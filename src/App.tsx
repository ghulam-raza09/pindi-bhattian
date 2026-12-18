import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DirectorySection } from './components/DirectorySection';
import { EmergencyServicesSection } from './components/EmergencyServicesSection';
import { PromotionToolkitSection } from './components/PromotionToolkitSection';
import { ListingDetailModal } from './components/ListingDetailModal';
import { AddBusinessModal } from './components/AddBusinessModal';
import { PINDI_AREAS, SEED_LISTINGS, SEED_REVIEWS } from './data/seedListings';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  DirectoryListing,
  FilterCriteria,
  ListingFormInput,
  ListingReview,
  PrimaryCategory,
} from './types/directory';
import {
  buildLocalBusinessJsonLd,
  buildSlugId,
  filterListings,
} from './utils/directory';

const LOCAL_LISTINGS_KEY = 'pb_guide_local_listings_v1';
const LOCAL_REVIEWS_KEY = 'pb_guide_local_reviews_v1';
const LOCAL_PROMO_KEY = 'pb_guide_promo_tasks_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [firestoreListings, setFirestoreListings] = useState<DirectoryListing[]>([]);
  const [localListings, setLocalListings] = useState<DirectoryListing[]>(() =>
    readLocalJson<DirectoryListing[]>(LOCAL_LISTINGS_KEY, [])
  );
  const [reviewsByListing, setReviewsByListing] = useState<Record<string, ListingReview[]>>(() => {
    const initial: Record<string, ListingReview[]> = {};
    for (const rev of SEED_REVIEWS) {
      initial[rev.listingId] = [...(initial[rev.listingId] || []), rev];
    }
    const savedLocal = readLocalJson<Record<string, ListingReview[]>>(LOCAL_REVIEWS_KEY, {});
    for (const [listingId, revs] of Object.entries(savedLocal)) {
      initial[listingId] = [...revs, ...(initial[listingId] || [])];
    }
    return initial;
  });

  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() =>
    readLocalJson<string[]>(LOCAL_PROMO_KEY, ['w1-seo-meta'])
  );

  const [filters, setFilters] = useState<FilterCriteria>({
    category: 'all',
    area: 'all',
    subCategory: 'all',
    searchQuery: '',
    onlyOffers: false,
  });

  const [selectedListing, setSelectedListing] = useState<DirectoryListing | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Merge Firestore, local, and seed listings cleanly
  const allListings = useMemo(() => {
    const seen = new Set<string>();
    const combined: DirectoryListing[] = [];
    for (const list of [firestoreListings, localListings, SEED_LISTINGS]) {
      for (const item of list) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          combined.push(item);
        }
      }
    }
    return combined;
  }, [firestoreListings, localListings]);

  const filteredListings = useMemo(
    () => filterListings(allListings, filters),
    [allListings, filters]
  );

  const counts = useMemo(() => {
    let education = 0;
    let shops = 0;
    let services = 0;
    for (const item of allListings) {
      if (item.primaryCategory === 'education') education += 1;
      else if (item.primaryCategory === 'shops') shops += 1;
      else if (item.primaryCategory === 'services') services += 1;
    }
    return {
      total: allListings.length,
      education,
      shops,
      services,
      areas: PINDI_AREAS.length,
    };
  }, [allListings]);

  // Startup Firestore connection check & auth subscription
  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Fetch public Firestore directory listings once on mount
  useEffect(() => {
    let cancelled = false;
    async function loadFirestoreListings() {
      const path = 'listings';
      try {
        const q = query(
          collection(db, path),
          where('primaryCategory', 'in', ['education', 'shops', 'services']),
          limit(60)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const rows: DirectoryListing[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name || ''),
            englishName: String(d.englishName || ''),
            primaryCategory: d.primaryCategory as PrimaryCategory,
            subCategory: String(d.subCategory || ''),
            area: String(d.area || ''),
            addressDetail: String(d.addressDetail || ''),
            phone: String(d.phone || ''),
            hours: String(d.hours || ''),
            specialty: String(d.specialty || ''),
            classLevel: d.classLevel ? String(d.classLevel) : undefined,
            mapsUrl: d.mapsUrl ? String(d.mapsUrl) : undefined,
            seasonalOffer: d.seasonalOffer ? String(d.seasonalOffer) : undefined,
            isFeatured: Boolean(d.isFeatured),
            verified: Boolean(d.verified),
            ownerUid: String(d.ownerUid || ''),
            source: 'firestore',
          };
        });
        setFirestoreListings(rows);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
    loadFirestoreListings();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load user's promotion progress from Firestore when signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const uid = user.uid;
    let cancelled = false;
    async function loadPromo() {
      const docPath = `users/${uid}/promotionProgress/default`;
      try {
        const snap = await getDoc(doc(db, 'users', uid, 'promotionProgress', 'default'));
        if (!cancelled && snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.completedTaskIds)) {
            setCompletedTaskIds(data.completedTaskIds.map(String));
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, docPath);
      }
    }
    loadPromo();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Deep-link ?listing=<id> support for QR codes
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const listingId = params.get('listing');
    if (listingId) {
      const found = allListings.find((l) => l.id === listingId);
      if (found) {
        setSelectedListing(found);
      }
    }
  }, [allListings]);

  // Fetch Firestore reviews when a Firestore-backed listing is opened
  useEffect(() => {
    if (!selectedListing || selectedListing.source !== 'firestore') return;
    const listingId = selectedListing.id;
    let cancelled = false;
    async function loadReviews() {
      const path = `listings/${listingId}/reviews`;
      try {
        const q = query(
          collection(db, 'listings', listingId, 'reviews'),
          where('listingId', '==', listingId),
          limit(50)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const remoteReviews: ListingReview[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            listingId,
            authorUid: String(d.authorUid || ''),
            authorName: String(d.authorName || ''),
            rating: Number(d.rating || 5),
            comment: String(d.comment || ''),
            createdAtLabel: 'تصدیق شدہ صارف',
          };
        });
        setReviewsByListing((prev) => {
          const existingLocal = (prev[listingId] || []).filter(
            (r) => !remoteReviews.some((rr) => rr.id === r.id)
          );
          return {
            ...prev,
            [listingId]: [...remoteReviews, ...existingLocal],
          };
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [selectedListing]);

  // Inject dynamic Schema.org JSON-LD into <head> for selected listing or top directory items
  useEffect(() => {
    const existingScript = document.getElementById('dynamic-listing-jsonld');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'dynamic-listing-jsonld';
    script.type = 'application/ld+json';

    if (selectedListing) {
      const revs = reviewsByListing[selectedListing.id] || [];
      script.textContent = JSON.stringify(buildLocalBusinessJsonLd(selectedListing, revs));
    } else {
      const itemListSchema = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'پنڈی بھٹیاں گائیڈ — مقامی فہرست | Pindi Bhattian Directory',
        numberOfItems: filteredListings.length,
        itemListElement: filteredListings.slice(0, 10).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: buildLocalBusinessJsonLd(item, reviewsByListing[item.id] || []),
        })),
      };
      script.textContent = JSON.stringify(itemListSchema);
    }

    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [selectedListing, filteredListings, reviewsByListing]);

  const showToast = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 5000);
  };

  const handleSelectCategoryAndScroll = (category: PrimaryCategory | 'all', sectionId: string) => {
    if (sectionId === 'directory' || category !== 'all') {
      setFilters((prev) => ({
        ...prev,
        category,
        subCategory: 'all',
      }));
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickSearch = (queryStr: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: queryStr }));
    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleUpdateFilters = (patch: Partial<FilterCriteria>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters({
      category: 'all',
      area: 'all',
      subCategory: 'all',
      searchQuery: '',
      onlyOffers: false,
    });
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGooglePopup();
      showToast('گوگل اکاؤنٹ کامیابی سے منسلک ہو گیا ہے۔');
    } catch {
      showToast('گوگل سائن ان مکمل نہیں ہو سکا، آپ مقامی طور پر بھی لسٹنگ محفوظ کر سکتے ہیں۔');
    }
  };

  const handleSubmitListing = async (input: ListingFormInput) => {
    const newId = buildSlugId(input.englishName);
    const primaryCategory = input.primaryCategory as PrimaryCategory;
    const isVerifiedOwner = Boolean(user && user.emailVerified);

    const newListing: DirectoryListing = {
      id: newId,
      name: input.name.trim(),
      englishName: input.englishName.trim(),
      primaryCategory,
      subCategory: input.subCategory.trim(),
      area: input.area.trim(),
      addressDetail: input.addressDetail.trim(),
      phone: input.phone.trim(),
      hours: input.hours.trim(),
      specialty: input.specialty.trim(),
      classLevel: input.classLevel.trim() || undefined,
      mapsUrl: input.mapsUrl.trim() || undefined,
      seasonalOffer: input.seasonalOffer.trim() || undefined,
      isFeatured: false,
      verified: false,
      ownerUid: isVerifiedOwner ? user!.uid : 'local-owner',
      source: isVerifiedOwner ? 'firestore' : 'local',
    };

    if (isVerifiedOwner && user) {
      const path = `listings/${newId}`;
      try {
        const payload: Record<string, unknown> = {
          name: newListing.name,
          englishName: newListing.englishName,
          primaryCategory: newListing.primaryCategory,
          subCategory: newListing.subCategory,
          area: newListing.area,
          addressDetail: newListing.addressDetail,
          phone: newListing.phone,
          hours: newListing.hours,
          specialty: newListing.specialty,
          isFeatured: false,
          verified: false,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (newListing.classLevel) payload.classLevel = newListing.classLevel;
        if (newListing.mapsUrl) payload.mapsUrl = newListing.mapsUrl;
        if (newListing.seasonalOffer) payload.seasonalOffer = newListing.seasonalOffer;

        await setDoc(doc(db, 'listings', newId), payload);
        setFirestoreListings((prev) => [newListing, ...prev]);
        showToast(`"${newListing.name}" کلاؤڈ ڈائریکٹری میں کامیابی سے شامل کر دیا گیا!`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      const updatedLocal = [newListing, ...localListings];
      setLocalListings(updatedLocal);
      window.localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(updatedLocal));
      showToast(`"${newListing.name}" ڈائریکٹری میں شامل کر دیا گیا!`);
    }

    setFilters((prev) => ({
      ...prev,
      category: 'all',
      area: 'all',
      subCategory: 'all',
      searchQuery: '',
      onlyOffers: false,
    }));
    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitReview = async (
    listingId: string,
    authorName: string,
    rating: number,
    comment: string
  ) => {
    const target = allListings.find((l) => l.id === listingId);
    const reviewId = buildSlugId(`rev-${authorName}`);
    const isVerifiedOwner = Boolean(user && user.emailVerified);

    const newReview: ListingReview = {
      id: reviewId,
      listingId,
      authorUid: isVerifiedOwner ? user!.uid : 'local-reviewer',
      authorName,
      rating,
      comment,
      createdAtLabel: 'ابھی',
    };

    if (target?.source === 'firestore' && isVerifiedOwner && user) {
      const path = `listings/${listingId}/reviews/${reviewId}`;
      try {
        await setDoc(doc(db, 'listings', listingId, 'reviews', reviewId), {
          listingId,
          authorUid: user.uid,
          authorName,
          rating,
          comment,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      const savedLocal = readLocalJson<Record<string, ListingReview[]>>(LOCAL_REVIEWS_KEY, {});
      savedLocal[listingId] = [newReview, ...(savedLocal[listingId] || [])];
      window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(savedLocal));
    }

    setReviewsByListing((prev) => ({
      ...prev,
      [listingId]: [newReview, ...(prev[listingId] || [])],
    }));
  };

  const handleTogglePromotionTask = async (taskId: string) => {
    const exists = completedTaskIds.includes(taskId);
    const next = exists
      ? completedTaskIds.filter((id) => id !== taskId)
      : [...completedTaskIds, taskId];

    setCompletedTaskIds(next);
    window.localStorage.setItem(LOCAL_PROMO_KEY, JSON.stringify(next));

    if (user && user.emailVerified) {
      const path = `users/${user.uid}/promotionProgress/default`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'promotionProgress', 'default'), {
          ownerUid: user.uid,
          completedTaskIds: next.slice(0, 40),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#FBF9F5] text-stone-900">
      <Header
        onSelectCategoryAndScroll={handleSelectCategoryAndScroll}
        onOpenAddBusiness={() => setIsAddModalOpen(true)}
      />

      {bannerMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#14532D] text-white text-xs sm:text-sm py-2.5 px-4 text-center"
        >
          {bannerMessage}
        </div>
      )}

      <main className="flex-1">
        <HeroSection
          totalListings={counts.total}
          educationCount={counts.education}
          shopsCount={counts.shops}
          servicesCount={counts.services}
          areasCount={counts.areas}
          onQuickSearch={handleQuickSearch}
          onJumpToCategory={(cat) => handleSelectCategoryAndScroll(cat, 'directory')}
          onOpenAddBusiness={() => setIsAddModalOpen(true)}
        />

        <DirectorySection
          listings={allListings}
          filteredListings={filteredListings}
          reviewsByListing={reviewsByListing}
          filters={filters}
          onUpdateFilters={handleUpdateFilters}
          onResetFilters={handleResetFilters}
          onOpenDetail={(item) => setSelectedListing(item)}
          onOpenAddBusiness={() => setIsAddModalOpen(true)}
        />

        <EmergencyServicesSection />

        <PromotionToolkitSection
          listings={allListings}
          completedTaskIds={completedTaskIds}
          onToggleTask={handleTogglePromotionTask}
        />
      </main>

      <footer className="border-t border-stone-200 bg-white py-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-stone-600">
          <div>
            <p className="text-base font-bold text-stone-900 font-editorial mb-1">
              پنڈی بھٹیاں گائیڈ — Pindi Bhattian Guide
            </p>
            <p>
              تعلیمی ادارے، مین بازار کی مشہور دکانیں اور مقامی شہری خدمات · ضلع حافظ آباد، پنجاب
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectCategoryAndScroll('education', 'directory')}
              className="hover:text-stone-900 cursor-pointer"
            >
              تعلیمی ادارے
            </button>
            <button
              type="button"
              onClick={() => handleSelectCategoryAndScroll('shops', 'directory')}
              className="hover:text-stone-900 cursor-pointer"
            >
              مشہور دکانیں
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="font-semibold text-[#14532D] hover:underline cursor-pointer"
            >
              بزنس شامل کریں
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => signOutUser()}
                className="text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                سائن آؤٹ ({user.displayName || 'صارف'})
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                گوگل سائن ان
              </button>
            )}
          </div>
        </div>
      </footer>

      <ListingDetailModal
        listing={selectedListing}
        reviews={selectedListing ? reviewsByListing[selectedListing.id] || [] : []}
        onClose={() => setSelectedListing(null)}
        onSubmitReview={handleSubmitReview}
      />

      <AddBusinessModal
        isOpen={isAddModalOpen}
        user={user}
        onClose={() => setIsAddModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSubmitListing={handleSubmitListing}
      />
    </div>
  );
}

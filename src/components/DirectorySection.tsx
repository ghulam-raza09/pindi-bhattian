import { useState } from 'react';
import {
  Clock,
  ExternalLink,
  GraduationCap,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Store,
  Stethoscope,
} from 'lucide-react';
import { PINDI_AREAS, SUBCATEGORIES_BY_PRIMARY } from '../data/seedListings';
import { DirectoryListing, FilterCriteria, ListingReview, PrimaryCategory } from '../types/directory';
import { CATEGORY_LABELS, computeListingRating } from '../utils/directory';

interface DirectorySectionProps {
  listings: DirectoryListing[];
  filteredListings: DirectoryListing[];
  reviewsByListing: Record<string, ListingReview[]>;
  filters: FilterCriteria;
  onUpdateFilters: (patch: Partial<FilterCriteria>) => void;
  onResetFilters: () => void;
  onOpenDetail: (listing: DirectoryListing) => void;
  onOpenAddBusiness: () => void;
}

const CATEGORY_CARDS: {
  id: PrimaryCategory;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}[] = [
  {
    id: 'education',
    title: 'تعلیم و تربیت',
    subtitle: 'سرکاری و نجی اسکول، کالجز، اکیڈمیز اور کمپیوٹر سینٹرز',
    image: '/src/assets/images/cat_education_campus_1797599493274.jpg',
    alt: 'پنڈی بھٹیاں کا تعلیمی کیمپس اور کالج عمارت',
  },
  {
    id: 'shops',
    title: 'مشہور دکانیں و بازار',
    subtitle: 'کپڑا، الیکٹرانکس، میڈیکل اسٹورز، بیکریز اور جنرل اسٹورز',
    image: '/src/assets/images/cat_bazaar_shops_1797599492371.jpg',
    alt: 'پنڈی بھٹیاں مین بازار کی کپڑے اور مقامی اشیاء کی دکان',
  },
  {
    id: 'services',
    title: 'ضروری شہری خدمات',
    subtitle: 'ہسپتال، بینک، ٹرانسپورٹ ویگن اسٹینڈ اور عوامی سہولیات',
    image: '/src/assets/images/cat_essential_services_1797599494737.jpg',
    alt: 'پنڈی بھٹیاں تحصیل ہیڈکوارٹر ہسپتال اور شہری خدمات مرکز',
  },
];

export function DirectorySection({
  filteredListings,
  reviewsByListing,
  filters,
  onUpdateFilters,
  onResetFilters,
  onOpenDetail,
  onOpenAddBusiness,
}: DirectorySectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const availableSubCategories =
    filters.category === 'all'
      ? [
          ...SUBCATEGORIES_BY_PRIMARY.education,
          ...SUBCATEGORIES_BY_PRIMARY.shops,
          ...SUBCATEGORIES_BY_PRIMARY.services,
        ]
      : SUBCATEGORIES_BY_PRIMARY[filters.category];

  return (
    <section id="directory" className="py-14 border-b border-stone-200 bg-[#FBF9F5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#14532D] mb-2">
              مقامی لسٹنگز · واحد بنیادی کیٹیگری اصول
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              پنڈی بھٹیاں کے تعلیمی ادارے، بازار اور ضروری خدمات
            </h2>
          </div>
          <p className="text-sm text-stone-600 max-w-md leading-relaxed">
            ہر دکان یا ادارے کو صرف ایک بنیادی کیٹیگری دی گئی ہے تاکہ آپ محلے، چوک اور روڈ کے حساب سے درست معلومات فوری حاصل کر سکیں۔
          </p>
        </div>

        {/* 3 Category Editorial Spotlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {CATEGORY_CARDS.map((cat) => {
            const isActive = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    category: isActive ? 'all' : cat.id,
                    subCategory: 'all',
                  })
                }
                className={`group text-right bg-white rounded-xl overflow-hidden border transition-colors cursor-pointer flex flex-col ${
                  isActive
                    ? 'border-[#14532D] ring-1 ring-[#14532D]'
                    : 'border-stone-200 hover:border-stone-400'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#EAE4D7] overflow-hidden relative">
                  {!failedImages[cat.id] ? (
                    <img
                      src={cat.image}
                      alt={cat.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [cat.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-stone-200 text-stone-600">
                      {cat.id === 'education' ? (
                        <GraduationCap className="w-10 h-10" />
                      ) : cat.id === 'shops' ? (
                        <Store className="w-10 h-10" />
                      ) : (
                        <Stethoscope className="w-10 h-10" />
                      )}
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-stone-500 mb-1">
                      {isActive ? 'فعال فلٹر · کلک کر کے سب دیکھیں' : 'کیٹیگری دیکھیں'}
                    </p>
                    <h3 className="text-lg font-bold text-stone-900 mb-1.5">{cat.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{cat.subtitle}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Filter & Search Toolbar */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-200">
            {/* Primary Category Segmented Buttons */}
            <div
              role="group"
              aria-label="بنیادی کیٹیگری فلٹر"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4EFE6] rounded-lg"
            >
              {(
                [
                  { key: 'all', label: 'سب' },
                  { key: 'education', label: 'تعلیم' },
                  { key: 'shops', label: 'مشہور دکانیں' },
                  { key: 'services', label: 'ضروری خدمات' },
                ] as const
              ).map((tab) => {
                const active = filters.category === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateFilters({ category: tab.key, subCategory: 'all' })
                    }
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#14532D] text-white'
                        : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search Field */}
            <div className="relative flex-1 max-w-md">
              <label htmlFor="directory-search" className="sr-only">
                نام، علاقہ یا خاص چیز تلاش کریں
              </label>
              <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="directory-search"
                type="text"
                value={filters.searchQuery}
                onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                placeholder="نام، محلہ، چوک یا روڈ تلاش کریں..."
                className="w-full pr-10 pl-4 py-2.5 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          {/* Secondary Area, SubCategory, and Seasonal Offer Filters */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            <div>
              <label htmlFor="area-filter" className="block text-xs text-stone-500 mb-1">
                محلہ / چوک / روڈ
              </label>
              <select
                id="area-filter"
                value={filters.area}
                onChange={(e) => onUpdateFilters({ area: e.target.value })}
                className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              >
                <option value="all">تمام علاقے (پنڈی بھٹیاں)</option>
                {PINDI_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subcategory-filter" className="block text-xs text-stone-500 mb-1">
                ذیلی قسم
              </label>
              <select
                id="subcategory-filter"
                value={filters.subCategory}
                onChange={(e) => onUpdateFilters({ subCategory: e.target.value })}
                className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              >
                <option value="all">تمام اقسام</option>
                {availableSubCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center pt-4 sm:pt-5">
              <label className="inline-flex items-center gap-2.5 text-sm text-stone-800 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filters.onlyOffers}
                  onChange={(e) => onUpdateFilters({ onlyOffers: e.target.checked })}
                  className="w-4 h-4 accent-[#9A3412] rounded cursor-pointer"
                />
                <span>صرف سیزنل آفرز (عید / داخلے)</span>
              </label>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-3 pt-2 sm:pt-5">
              <span className="text-xs text-stone-500 tabular-nums" data-testid="listing-count">
                نتائج: {filteredListings.length}
              </span>
              {(filters.category !== 'all' ||
                filters.area !== 'all' ||
                filters.subCategory !== 'all' ||
                filters.searchQuery.trim() !== '' ||
                filters.onlyOffers) && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-xs font-medium text-[#9A3412] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  فلٹر صاف کریں
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Listings Grid or Empty State */}
        {filteredListings.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
            <h3 className="text-lg font-bold text-stone-900 mb-2">
              اس تلاش کے مطابق کوئی لسٹنگ نہیں ملی
            </h3>
            <p className="text-sm text-stone-600 mb-6">
              آپ فلٹر تبدیل کر کے دیکھ سکتے ہیں یا اپنا کاروبار یا تعلیمی ادارہ خود شامل کر سکتے ہیں۔
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-4 py-2 text-sm font-medium border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
              >
                تمام لسٹنگز دکھائیں
              </button>
              <button
                type="button"
                onClick={onOpenAddBusiness}
                className="px-4 py-2 text-sm font-medium bg-[#14532D] text-white rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                نیا بزنس شامل کریں
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="directory-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredListings.map((item) => {
              const itemReviews = reviewsByListing[item.id] || [];
              const rating = computeListingRating(itemReviews);

              return (
                <article
                  key={item.id}
                  className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-stone-400 transition-colors"
                >
                  <div>
                    {/* Unboxed inline metadata kicker with typographic separators */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-2.5">
                      <span className="font-semibold text-[#14532D]">
                        {CATEGORY_LABELS[item.primaryCategory].ur}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.subCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.area}</span>
                    </div>

                    <h3 className="text-lg font-bold text-stone-900 leading-snug mb-1">
                      {item.name}
                    </h3>
                    <p className="text-xs text-stone-500 mb-3" dir="ltr">
                      {item.englishName}
                    </p>

                    <p className="text-sm text-stone-700 leading-relaxed mb-4">
                      {item.specialty}
                    </p>

                    {item.classLevel && (
                      <p className="text-xs text-stone-700 mb-2">
                        <span className="font-semibold text-stone-900">کلاس لیول: </span>
                        {item.classLevel}
                      </p>
                    )}

                    {item.seasonalOffer && (
                      <p className="text-xs font-medium text-[#9A3412] pt-2 border-t border-stone-100">
                        سیزنل آفر: {item.seasonalOffer}
                      </p>
                    )}
                  </div>

                  <div>
                    {/* Clean operational details separated by hairline divider */}
                    <div className="pt-4 border-t border-stone-200 space-y-2 text-xs text-stone-600 mb-4">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 mt-0.5 shrink-0" />
                        <span>{item.addressDetail}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span>{item.hours}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex items-center gap-1.5 text-stone-900 font-medium hover:text-[#14532D]"
                        >
                          <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span dir="ltr" className="font-mono-tabular">
                            {item.phone}
                          </span>
                        </a>

                        <div className="flex items-center gap-2 text-stone-500">
                          {item.verified && (
                            <span className="inline-flex items-center gap-1 text-[#14532D]">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>تصدیق شدہ</span>
                            </span>
                          )}
                          {rating.count > 0 && (
                            <span className="inline-flex items-center gap-1 tabular-nums text-stone-700">
                              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              <span>{rating.average}</span>
                              <span className="text-stone-400">({rating.count})</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="flex-1 px-3.5 py-2 text-xs font-medium bg-[#14532D] text-white rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        تفصیل، ریویوز اور QR
                      </button>
                      {item.mapsUrl && (
                        <a
                          href={item.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.name} گوگل میپ پر دیکھیں`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 text-stone-700 rounded-lg hover:border-stone-900 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>گوگل میپ</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { DirectoryListing, ListingReview } from '../types/directory';
import {
  buildLocalBusinessJsonLd,
  CATEGORY_LABELS,
  computeListingRating,
  validateReviewInput,
} from '../utils/directory';

interface ListingDetailModalProps {
  listing: DirectoryListing | null;
  reviews: ListingReview[];
  onClose: () => void;
  onSubmitReview: (listingId: string, authorName: string, rating: number, comment: string) => Promise<void>;
}

export function ListingDetailModal({
  listing,
  reviews,
  onClose,
  onSubmitReview,
}: ListingDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'reviews' | 'qr' | 'seo'>('reviews');
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedSchema, setCopiedSchema] = useState(false);

  useEffect(() => {
    if (!listing) return;
    setActiveTab('reviews');
    setFormErrors({});
    setReviewSubmitted(false);
    setCopiedSchema(false);

    const shareUrl = `${window.location.origin}${window.location.pathname}?listing=${encodeURIComponent(listing.id)}`;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#14532D', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [listing]);

  useEffect(() => {
    if (!listing) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  const ratingStats = computeListingRating(reviews);
  const jsonLdObj = buildLocalBusinessJsonLd(listing, reviews);
  const jsonLdString = JSON.stringify(jsonLdObj, null, 2);

  const handleReviewFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateReviewInput(authorName, rating, comment);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    try {
      await onSubmitReview(listing.id, authorName.trim(), rating, comment.trim());
      setAuthorName('');
      setRating(5);
      setComment('');
      setReviewSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyJsonLd = () => {
    navigator.clipboard?.writeText(jsonLdString);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-stone-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-stone-500 mb-1">
              {CATEGORY_LABELS[listing.primaryCategory].ur} · {listing.subCategory} · {listing.area}
            </p>
            <h2 id="detail-modal-title" className="text-xl font-bold text-stone-900">
              {listing.name}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5" dir="ltr">
              {listing.englishName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="تفصیل بند کریں"
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Verified Summary Block */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3 text-sm">
            <p className="text-stone-800 leading-relaxed">{listing.specialty}</p>
            {listing.classLevel && (
              <p className="text-xs text-stone-700">
                <strong className="text-stone-900">کلاس / ڈگری لیول:</strong> {listing.classLevel}
              </p>
            )}
            {listing.seasonalOffer && (
              <p className="text-xs font-semibold text-[#9A3412] pt-2 border-t border-stone-100">
                سیزنل آفر: {listing.seasonalOffer}
              </p>
            )}

            <div className="pt-3 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-700">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span>{listing.addressDetail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                <span>{listing.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                <a href={`tel:${listing.phone}`} dir="ltr" className="font-mono-tabular font-semibold text-stone-900 hover:text-[#14532D]">
                  {listing.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                {listing.verified && (
                  <span className="inline-flex items-center gap-1 text-[#14532D] font-medium">
                    <ShieldCheck className="w-4 h-4" />
                    تصدیق شدہ معلومات
                  </span>
                )}
                {listing.mapsUrl && (
                  <a
                    href={listing.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#14532D] font-semibold hover:underline"
                  >
                    <span>گوگل میپ کھولیں</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-[#EAE4D7] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'reviews' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              ریویوز و فیڈبیک ({ratingStats.count})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'qr' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>دکان کا QR کارڈ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'seo' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>لوکل SEO اسکیما</span>
            </button>
          </div>

          {/* Tab 1: Community Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">صارفین کے تاثرات</h3>
                {ratingStats.count > 0 && (
                  <p className="text-sm font-medium text-stone-800 inline-flex items-center gap-1.5 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>{ratingStats.average} / 5</span>
                    <span className="text-stone-500 text-xs">({ratingStats.count} ریویوز)</span>
                  </p>
                )}
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm text-stone-600 bg-white border border-stone-200 rounded-xl p-4">
                  ابھی تک کوئی ریویو درج نہیں ہوا۔ اپنا تجربہ شیئر کر کے پنڈی بھٹیاں کے شہریوں کی رہنمائی کریں۔
                </p>
              ) : (
                <div className="space-y-3" data-testid="reviews-list">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="bg-white border border-stone-200 rounded-xl p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-stone-900">{rev.authorName}</span>
                        <span className="text-xs text-stone-500 inline-flex items-center gap-1 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {rev.rating} · {rev.createdAtLabel}
                        </span>
                      </div>
                      <p className="text-sm text-stone-700 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Review Form */}
              <form
                onSubmit={handleReviewFormSubmit}
                className="bg-white border border-stone-200 rounded-xl p-5 space-y-4"
              >
                <h4 className="text-sm font-bold text-stone-900">اپنا ریویو شامل کریں</h4>

                {reviewSubmitted && (
                  <p className="text-xs font-medium text-[#14532D] bg-[#14532D]/10 px-3 py-2 rounded-lg">
                    شکریہ! آپ کا ریویو کامیابی سے شامل کر دیا گیا ہے۔
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="review-author" className="block text-xs text-stone-600 mb-1">
                      آپ کا نام
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="مثلاً محمد علی"
                      className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
                    />
                    {formErrors.authorName && (
                      <p className="text-xs text-red-700 mt-1">{formErrors.authorName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="review-rating" className="block text-xs text-stone-600 mb-1">
                      ریٹنگ (1 تا 5)
                    </label>
                    <select
                      id="review-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
                    >
                      <option value={5}>5 — بہترین</option>
                      <option value={4}>4 — عمدہ</option>
                      <option value={3}>3 — مناسب</option>
                      <option value={2}>2 — بہتری کی گنجائش</option>
                      <option value={1}>1 — غیر تسلی بخش</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="review-comment" className="block text-xs text-stone-600 mb-1">
                    آپ کا فیڈبیک
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="سروس، معیار، فیس یا قیمتوں کے بارے میں اپنی رائے لکھیں..."
                    className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
                  />
                  {formErrors.comment && (
                    <p className="text-xs text-red-700 mt-1">{formErrors.comment}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'محفوظ ہو رہا ہے...' : 'ریویو جمع کروائیں'}
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Printable Shop Counter QR Card */}
          {activeTab === 'qr' && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 text-center space-y-4">
              <p className="text-xs font-medium text-[#9A3412]">
                دکاندار پارٹنرشپ کاؤنٹر کارڈ · پنڈی بھٹیاں گائیڈ
              </p>
              <h3 className="text-lg font-bold text-stone-900">{listing.name}</h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                یہ QR کوڈ پرنٹ کر کے اپنے کاؤنٹر پر لگائیں تاکہ گاہک اسکین کر کے آپ کی دکان کے اوقات، گوگل میپ اور ریویوز دیکھ سکیں۔
              </p>
              {qrDataUrl && (
                <div className="inline-block p-4 bg-white border border-stone-200 rounded-xl">
                  <img
                    src={qrDataUrl}
                    alt={`${listing.name} QR Code`}
                    className="w-44 h-44 mx-auto"
                  />
                  <p className="text-xs text-stone-500 mt-2">{listing.area} · پنڈی بھٹیاں</p>
                </div>
              )}
              {qrDataUrl && (
                <div>
                  <a
                    href={qrDataUrl}
                    download={`${listing.id}-qr.png`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>QR کارڈ ڈاؤن لوڈ کریں</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Local SEO JSON-LD Schema */}
          {activeTab === 'seo' && (
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    خودکار Schema.org (JSON-LD) لوکل اسکیما
                  </h3>
                  <p className="text-xs text-stone-500">
                    ہر لسٹنگ کے ساتھ "Pindi Bhattian" اور "پنڈی بھٹیاں" کے لوکل SEO اسکیما خودکار طور پر منسلک ہے۔
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyJsonLd}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-300 rounded-lg text-xs font-medium text-stone-800 hover:bg-stone-50 cursor-pointer shrink-0"
                >
                  {copiedSchema ? <Check className="w-3.5 h-3.5 text-[#14532D]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSchema ? 'کاپی ہو گیا' : 'اسکیما کاپی کریں'}</span>
                </button>
              </div>
              <pre
                dir="ltr"
                className="text-xs font-mono-tabular bg-stone-950 text-stone-100 p-4 rounded-lg overflow-x-auto leading-relaxed"
              >
                {jsonLdString}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

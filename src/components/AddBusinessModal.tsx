import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, X } from 'lucide-react';
import { PINDI_AREAS, SUBCATEGORIES_BY_PRIMARY } from '../data/seedListings';
import { ListingFormInput, PrimaryCategory } from '../types/directory';
import { validateListingInput } from '../utils/directory';

interface AddBusinessModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSubmitListing: (input: ListingFormInput) => Promise<void>;
}

const INITIAL_FORM: ListingFormInput = {
  name: '',
  englishName: '',
  primaryCategory: 'shops',
  subCategory: 'کپڑا و گارمنٹس',
  area: 'مین بازار',
  addressDetail: '',
  phone: '',
  hours: '',
  specialty: '',
  classLevel: '',
  mapsUrl: '',
  seasonalOffer: '',
};

export function AddBusinessModal({
  isOpen,
  user,
  onClose,
  onGoogleSignIn,
  onSubmitListing,
}: AddBusinessModalProps) {
  const [form, setForm] = useState<ListingFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentSubCategories = form.primaryCategory
    ? SUBCATEGORIES_BY_PRIMARY[form.primaryCategory as PrimaryCategory]
    : [];

  const handlePrimaryChange = (cat: PrimaryCategory) => {
    const firstSub = SUBCATEGORIES_BY_PRIMARY[cat][0] || '';
    setForm((prev) => ({
      ...prev,
      primaryCategory: cat,
      subCategory: firstSub,
      classLevel: cat === 'education' ? prev.classLevel : '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateListingInput(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      await onSubmitListing(form);
      setForm(INITIAL_FORM);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-business-title"
    >
      <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 z-10 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="add-business-title" className="text-xl font-bold text-stone-900">
              بزنس یا تعلیمی ادارہ شامل کریں
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              دکانداروں، اسکولوں اور سروس فراہم کنندگان کے لیے سادہ و مفت اندراج فارم
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="فارم بند کریں"
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {/* Optional Google Auth banner for live cloud sync */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-stone-700 leading-relaxed">
              {user ? (
                <span>
                  گوگل اکاؤنٹ منسلک ہے ({user.displayName || user.email}) — آپ کی لسٹنگ براہِ راست کلاؤڈ ڈائریکٹری میں محفوظ ہوگی۔
                </span>
              ) : (
                <span>
                  کلاؤڈ ڈائریکٹری میں براہِ راست شائع کرنے کے لیے گوگل سے سائن ان کریں، یا ابھی مقامی طور پر شامل کریں۔
                </span>
              )}
            </div>
            {!user && (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="inline-flex items-center gap-2 px-3.5 py-2 border border-stone-300 bg-[#FBF9F5] text-stone-900 text-xs font-medium rounded-lg hover:border-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>گوگل سائن ان</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-name" className="block text-xs font-medium text-stone-700 mb-1">
                دکان یا ادارے کا نام (اردو) *
              </label>
              <input
                id="biz-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="مثلاً المدینہ بیکرز"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
              {errors.name && <p className="text-xs text-red-700 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="biz-en-name" className="block text-xs font-medium text-stone-700 mb-1">
                انگریزی نام (SEO کے لیے) *
              </label>
              <input
                id="biz-en-name"
                type="text"
                dir="ltr"
                value={form.englishName}
                onChange={(e) => setForm((p) => ({ ...p, englishName: e.target.value }))}
                placeholder="e.g. Al-Madina Bakers Pindi Bhattian"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
              {errors.englishName && <p className="text-xs text-red-700 mt-1">{errors.englishName}</p>}
            </div>
          </div>

          {/* Single Primary Category Selection */}
          <div>
            <span className="block text-xs font-medium text-stone-700 mb-2">
              بنیادی کیٹیگری (صرف ایک منتخب کریں) *
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'education', label: 'تعلیم' },
                  { id: 'shops', label: 'مشہور دکانیں' },
                  { id: 'services', label: 'ضروری خدمات' },
                ] as const
              ).map((cat) => {
                const active = form.primaryCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePrimaryChange(cat.id)}
                    className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {errors.primaryCategory && <p className="text-xs text-red-700 mt-1">{errors.primaryCategory}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-sub" className="block text-xs font-medium text-stone-700 mb-1">
                ذیلی قسم *
              </label>
              <select
                id="biz-sub"
                value={form.subCategory}
                onChange={(e) => setForm((p) => ({ ...p, subCategory: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              >
                {currentSubCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              {errors.subCategory && <p className="text-xs text-red-700 mt-1">{errors.subCategory}</p>}
            </div>

            <div>
              <label htmlFor="biz-area" className="block text-xs font-medium text-stone-700 mb-1">
                محلہ / چوک / روڈ *
              </label>
              <select
                id="biz-area"
                value={form.area}
                onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              >
                {PINDI_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
              {errors.area && <p className="text-xs text-red-700 mt-1">{errors.area}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="biz-address" className="block text-xs font-medium text-stone-700 mb-1">
              مکمل پتہ اور قریبی مشہور نشان *
            </label>
            <input
              id="biz-address"
              type="text"
              value={form.addressDetail}
              onChange={(e) => setForm((p) => ({ ...p, addressDetail: e.target.value }))}
              placeholder="مثلاً مین بازار گلی نمبر 2، نزد پرانا ڈاکخانہ، پنڈی بھٹیاں"
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
            />
            {errors.addressDetail && <p className="text-xs text-red-700 mt-1">{errors.addressDetail}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-phone" className="block text-xs font-medium text-stone-700 mb-1">
                فون / واٹس ایپ نمبر *
              </label>
              <input
                id="biz-phone"
                type="tel"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="0300-1234567"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 font-mono-tabular focus:outline-none focus:border-[#14532D]"
              />
              {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="biz-hours" className="block text-xs font-medium text-stone-700 mb-1">
                کھلنے اور بند ہونے کے اوقات *
              </label>
              <input
                id="biz-hours"
                type="text"
                value={form.hours}
                onChange={(e) => setForm((p) => ({ ...p, hours: e.target.value }))}
                placeholder="مثلاً صبح 9:00 تا رات 9:00"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
              {errors.hours && <p className="text-xs text-red-700 mt-1">{errors.hours}</p>}
            </div>
          </div>

          {form.primaryCategory === 'education' && (
            <div>
              <label htmlFor="biz-classlevel" className="block text-xs font-medium text-stone-700 mb-1">
                کلاس / ڈگری لیول *
              </label>
              <input
                id="biz-classlevel"
                type="text"
                value={form.classLevel}
                onChange={(e) => setForm((p) => ({ ...p, classLevel: e.target.value }))}
                placeholder="مثلاً پرائمری تا میٹرک / ایف ایس سی و آئی سی ایس"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
              {errors.classLevel && <p className="text-xs text-red-700 mt-1">{errors.classLevel}</p>}
            </div>
          )}

          <div>
            <label htmlFor="biz-specialty" className="block text-xs font-medium text-stone-700 mb-1">
              خاص اشیاء، کورسز یا سہولیات کی تفصیل *
            </label>
            <textarea
              id="biz-specialty"
              rows={2}
              value={form.specialty}
              onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))}
              placeholder="مثلاً تازہ مٹھائیاں، بیکری آئٹمز اور شادی کے آرڈرز..."
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
            />
            {errors.specialty && <p className="text-xs text-red-700 mt-1">{errors.specialty}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-maps" className="block text-xs font-medium text-stone-700 mb-1">
                گوگل میپس لنک (اختیاری)
              </label>
              <input
                id="biz-maps"
                type="url"
                dir="ltr"
                value={form.mapsUrl}
                onChange={(e) => setForm((p) => ({ ...p, mapsUrl: e.target.value }))}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
              {errors.mapsUrl && <p className="text-xs text-red-700 mt-1">{errors.mapsUrl}</p>}
            </div>

            <div>
              <label htmlFor="biz-offer" className="block text-xs font-medium text-stone-700 mb-1">
                سیزنل آفر / داخلہ اطلاع (اختیاری)
              </label>
              <input
                id="biz-offer"
                type="text"
                value={form.seasonalOffer}
                onChange={(e) => setForm((p) => ({ ...p, seasonalOffer: e.target.value }))}
                placeholder="مثلاً عید سیل 15% یا نئے داخلے جاری"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              منسوخ کریں
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-medium bg-[#14532D] text-white rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'شامل کیا جا رہا ہے...' : 'ڈائریکٹری میں شامل کریں'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { PrimaryCategory } from '../types/directory';

interface HeroSectionProps {
  totalListings: number;
  educationCount: number;
  shopsCount: number;
  servicesCount: number;
  areasCount: number;
  onQuickSearch: (query: string) => void;
  onJumpToCategory: (category: PrimaryCategory | 'all') => void;
  onOpenAddBusiness: () => void;
}

export function HeroSection({
  totalListings,
  educationCount,
  shopsCount,
  servicesCount,
  areasCount,
  onQuickSearch,
  onJumpToCategory,
  onOpenAddBusiness,
}: HeroSectionProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(heroQuery);
  };

  return (
    <section id="top" className="border-b border-stone-200 bg-[#FBF9F5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Two-column editorial split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Copy & Search Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-stone-500 mb-3">
                پنڈی بھٹیاں · ضلع حافظ آباد · تصدیق شدہ مقامی ڈائریکٹری
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-stone-900 leading-[1.35] text-balance mb-5">
                پنڈی بھٹیاں گائیڈ — تعلیمی ادارے، مشہور دکانیں اور مقامی لسٹنگ
              </h1>

              <p className="text-base text-stone-700 leading-[1.85] max-w-2xl mb-7">
                شہر کے سرکاری و نجی اسکول، کالجز، اکیڈمیز، مین بازار کی مشہور دکانیں، ہسپتال، بینک اور ویگن اسٹینڈ کے درست فون نمبرز، اوقاتِ کار اور گوگل میپ لنکس ایک مستند مقام پر پائیں۔
              </p>
            </div>

            <div>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                  <label htmlFor="hero-search-input" className="sr-only">
                    دکان، اسکول یا محلے کا نام تلاش کریں
                  </label>
                  <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-search-input"
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="مثلاً کالج روڈ، مین بازار، میڈیکل اسٹور، اسکول..."
                    className="w-full pr-10 pl-4 py-3 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تلاش کریں
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => onJumpToCategory('all')}
                  className="text-[#14532D] font-semibold hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  مکمل ڈائریکٹری دیکھیں ({totalListings})
                </button>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenAddBusiness}
                  className="text-[#9A3412] font-semibold hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  اپنا کاروبار یا ادارہ مفت شامل کریں
                </button>
              </div>
            </div>
          </div>

          {/* Focal Hero Photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-stone-200 bg-[#EAE4D7]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_pindi_bhattian_1797599493477.jpg"
                  alt="پنڈی بھٹیاں مین بازار کا تاریخی بابِ بازار اور دکانیں"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-stone-200 to-stone-300">
                  <MapPin className="w-10 h-10 text-[#14532D] mb-2" />
                  <p className="font-bold text-stone-800">پنڈی بھٹیاں گائیڈ</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                <p className="text-xs text-stone-200 mb-1">
                  پنڈی بھٹیاں · ایم ٹو و ایم فور موٹروے جنکشن
                </p>
                <p className="text-base font-semibold">
                  بابِ بازار، کالج روڈ اور جلالپور روڈ کی تصدیق شدہ شہری گائیڈ
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Operational Summary Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 border border-stone-200 rounded-xl overflow-hidden">
          <div className="p-5 bg-white">
            <p className="text-xs text-stone-500 mb-1">تعلیمی ادارے</p>
            <p className="text-2xl font-bold text-stone-900 tabular-nums">{educationCount}</p>
            <p className="text-xs text-stone-600 mt-1">اسکول، کالجز، اکیڈمیز و ٹیکنیکل</p>
          </div>
          <div className="p-5 bg-white">
            <p className="text-xs text-stone-500 mb-1">مشہور دکانیں و بازار</p>
            <p className="text-2xl font-bold text-stone-900 tabular-nums">{shopsCount}</p>
            <p className="text-xs text-stone-600 mt-1">کپڑا، بیکری، میڈیکل و الیکٹرانکس</p>
          </div>
          <div className="p-5 bg-white">
            <p className="text-xs text-stone-500 mb-1">ضروری شہری خدمات</p>
            <p className="text-2xl font-bold text-stone-900 tabular-nums">{servicesCount}</p>
            <p className="text-xs text-stone-600 mt-1">ہسپتال، بینک اور ویگن اسٹینڈ</p>
          </div>
          <div className="p-5 bg-white">
            <p className="text-xs text-stone-500 mb-1">شامل اہم علاقے</p>
            <p className="text-2xl font-bold text-stone-900 tabular-nums">{areasCount}</p>
            <p className="text-xs text-stone-600 mt-1">مین بازار، کالج روڈ و انٹرچینج</p>
          </div>
        </div>
      </div>
    </section>
  );
}

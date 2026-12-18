import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, CheckSquare, Copy, Download, Square } from 'lucide-react';
import { PROMOTION_PLAN_TASKS } from '../data/promotionPlan';
import { DirectoryListing, PrimaryCategory } from '../types/directory';
import { buildSocialPostTemplate } from '../utils/directory';

interface PromotionToolkitSectionProps {
  listings: DirectoryListing[];
  completedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
}

export function PromotionToolkitSection({
  listings,
  completedTaskIds,
  onToggleTask,
}: PromotionToolkitSectionProps) {
  const [postCategory, setPostCategory] = useState<PrimaryCategory>('shops');
  const [copiedPost, setCopiedPost] = useState(false);
  const [selectedShopId, setSelectedShopId] = useState<string>(listings[0]?.id || '');
  const [partnerQrUrl, setPartnerQrUrl] = useState('');

  const selectedShop = listings.find((l) => l.id === selectedShopId) || listings[0];
  const progressPercent = Math.round(
    (completedTaskIds.length / PROMOTION_PLAN_TASKS.length) * 100
  );

  const categoryFilteredForPost = listings.filter(
    (l) => l.primaryCategory === postCategory
  );
  const postTitle =
    postCategory === 'education'
      ? 'پنڈی بھٹیاں کے ٹاپ 5 تعلیمی ادارے'
      : postCategory === 'shops'
        ? 'پنڈی بھٹیاں کی ٹاپ 5 مشہور دکانیں'
        : 'پنڈی بھٹیاں کی ٹاپ 5 ضروری خدمات';

  const generatedPost = buildSocialPostTemplate(postTitle, categoryFilteredForPost);

  useEffect(() => {
    if (!selectedShop) return;
    const url = `${window.location.origin}${window.location.pathname}?listing=${encodeURIComponent(selectedShop.id)}`;
    QRCode.toDataURL(url, {
      width: 220,
      margin: 2,
      color: { dark: '#14532D', light: '#FFFFFF' },
    })
      .then(setPartnerQrUrl)
      .catch(() => setPartnerQrUrl(''));
  }, [selectedShop]);

  const handleCopyPost = () => {
    navigator.clipboard?.writeText(generatedPost);
    setCopiedPost(true);
    setTimeout(() => setCopiedPost(false), 2000);
  };

  return (
    <section id="promotion" className="py-14 bg-[#FBF9F5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#14532D] mb-2">
              پروموشن کی حکمتِ عملی · لوکل SEO اور کمیونٹی گروتھ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              30 دن کا پروموشن پلان اور دکاندار پارٹنرشپ ٹول کٹ
            </h2>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl px-5 py-3 flex items-center gap-4">
            <div>
              <p className="text-xs text-stone-500">مکمل شدہ اہداف</p>
              <p className="text-lg font-bold text-stone-900 tabular-nums">
                {completedTaskIds.length} / {PROMOTION_PLAN_TASKS.length} ({progressPercent}%)
              </p>
            </div>
          </div>
        </div>

        {/* 30-Day Interactive Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PROMOTION_PLAN_TASKS.map((task) => {
            const done = completedTaskIds.includes(task.id);
            return (
              <button
                key={task.id}
                type="button"
                aria-pressed={done}
                onClick={() => onToggleTask(task.id)}
                className={`text-right p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  done
                    ? 'bg-[#14532D]/5 border-[#14532D]'
                    : 'bg-white border-stone-200 hover:border-stone-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-2">
                    <span>
                      ہفتہ {task.week} · {task.dayRange} · {task.pillar}
                    </span>
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-[#14532D] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-stone-400 shrink-0" />
                    )}
                  </div>
                  <h3 className={`text-sm font-bold mb-1.5 ${done ? 'text-[#14532D]' : 'text-stone-900'}`}>
                    {task.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{task.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2-Column Growth Tools: Social Post Generator + Partner QR Counter Poster & GBP Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Top 5 Social Copy Generator */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs text-[#9A3412] font-medium mb-1">
                فیس بک، واٹس ایپ کمیونٹیز اور ٹک ٹاک ریلز
              </p>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                "پنڈی بھٹیاں کے ٹاپ 5..." ریڈی میڈ پوسٹ جنریٹر
              </h3>
              <p className="text-xs text-stone-600 mb-4">
                کسی بھی کیٹیگری کا انتخاب کر کے فوری اردو پوسٹ کاپی کریں اور مقامی سوشل گروپس میں شیئر کریں۔
              </p>

              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4EFE6] rounded-lg mb-4 w-fit">
                {(
                  [
                    { id: 'shops', label: 'مشہور دکانیں' },
                    { id: 'education', label: 'تعلیمی ادارے' },
                    { id: 'services', label: 'ضروری خدمات' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPostCategory(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      postCategory === tab.id
                        ? 'bg-[#14532D] text-white'
                        : 'text-stone-700 hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <pre className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-4 text-xs text-stone-800 whitespace-pre-wrap leading-relaxed font-sans max-h-64 overflow-y-auto">
                {generatedPost}
              </pre>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopyPost}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-medium rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {copiedPost ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPost ? 'پوسٹ کاپی ہو گئی' : 'واٹس ایپ / فیس بک کے لیے کاپی کریں'}</span>
              </button>
            </div>
          </div>

          {/* Partner QR Code + Google Business Profile Guidance */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs text-[#14532D] font-medium mb-1">
                دکاندار پارٹنرشپ و گوگل میپس
              </p>
              <h3 className="text-lg font-bold text-stone-900 mb-3">
                کاؤنٹر QR کارڈ اور گوگل بزنس پروفائل گائیڈ
              </h3>

              <label htmlFor="qr-shop-select" className="block text-xs text-stone-600 mb-1">
                QR کارڈ بنانے کے لیے دکان یا ادارہ منتخب کریں
              </label>
              <select
                id="qr-shop-select"
                value={selectedShop?.id || ''}
                onChange={(e) => setSelectedShopId(e.target.value)}
                className="w-full px-3 py-2 bg-[#FBF9F5] border border-stone-300 rounded-lg text-sm text-stone-900 mb-4 focus:outline-none focus:border-[#14532D]"
              >
                {listings.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.area})
                  </option>
                ))}
              </select>

              {selectedShop && partnerQrUrl && (
                <div className="flex items-center gap-4 p-4 bg-[#FBF9F5] border border-stone-200 rounded-xl mb-4">
                  <img
                    src={partnerQrUrl}
                    alt={`${selectedShop.name} QR`}
                    className="w-24 h-24 rounded border border-stone-200 bg-white shrink-0"
                  />
                  <div className="space-y-2 min-w-0">
                    <p className="text-sm font-bold text-stone-900 truncate">
                      {selectedShop.name}
                    </p>
                    <p className="text-xs text-stone-600">
                      کاؤنٹر پر پرنٹ کر کے لگائیں — گاہک براہِ راست ریویو اور لوکیشن دیکھ سکیں گے۔
                    </p>
                    <a
                      href={partnerQrUrl}
                      download={`${selectedShop.id}-counter-qr.png`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>QR امیج ڈاؤن لوڈ کریں</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-stone-200">
              <h4 className="text-xs font-bold text-stone-900 mb-2">
                گوگل میپس پر دکان شامل کرنے کے 3 آسان مراحل:
              </h4>
              <ol className="text-xs text-stone-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>گوگل میپس ایپ کھولیں اور "Contribute" یا "Add your business" منتخب کریں۔</li>
                <li>دکان کا درست نام، محلہ/چوک (پنڈی بھٹیاں) اور کھلنے کے اوقات درج کریں۔</li>
                <li>تصدیق کے بعد اپنا میپ لنک کاپی کر کے "بزنس شامل کریں" فارم میں جوڑ دیں۔</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

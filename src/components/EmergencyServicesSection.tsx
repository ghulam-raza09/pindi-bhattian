import { Phone, MapPin } from 'lucide-react';
import { EMERGENCY_NUMBERS } from '../data/seedListings';

export function EmergencyServicesSection() {
  return (
    <section id="services" className="py-14 border-b border-stone-200 bg-[#F4EFE6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#9A3412] mb-2">
              ہنگامی و ضروری خدمات · پنڈی بھٹیاں
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              فوری ایمرجنسی نمبرز اور شہری ہیلپ لائنز
            </h2>
          </div>
          <p className="text-sm text-stone-600 max-w-md leading-relaxed">
            کسی بھی ہنگامی صورتِ حال میں تصدیق شدہ سرکاری نمبرز پر فوری رابطہ کریں۔ تمام نمبرز 24 گھنٹے فعال ہیں۔
          </p>
        </div>

        <div className="border border-stone-200 rounded-xl overflow-hidden bg-stone-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px">
            {EMERGENCY_NUMBERS.map((item) => (
              <div key={item.number} className="p-5 bg-white flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-stone-500 mb-1">{item.sub}</p>
                  <h3 className="text-base font-bold text-stone-900 mb-2">{item.label}</h3>
                  <p className="text-xs text-stone-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{item.area}</span>
                  </p>
                </div>

                <a
                  href={`tel:${item.number}`}
                  aria-label={`${item.label} پر کال کریں ${item.number}`}
                  className="inline-flex items-center justify-between gap-2 px-3.5 py-2 bg-[#FBF9F5] border border-stone-200 rounded-lg text-stone-900 hover:border-[#14532D] hover:text-[#14532D] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span dir="ltr" className="font-mono-tabular text-sm font-semibold">
                    {item.number}
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

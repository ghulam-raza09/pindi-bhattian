import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PrimaryCategory } from '../types/directory';

interface HeaderProps {
  onSelectCategoryAndScroll: (category: PrimaryCategory | 'all', sectionId: string) => void;
  onOpenAddBusiness: () => void;
}

export function Header({ onSelectCategoryAndScroll, onOpenAddBusiness }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (category: PrimaryCategory | 'all', sectionId: string) => {
    setMobileMenuOpen(false);
    onSelectCategoryAndScroll(category, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="text-xl font-bold text-stone-900 font-editorial whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          پنڈی بھٹیاں گائیڈ
        </a>

        {/* Zone 2: 4-5 concise single-line navigation links */}
        <nav aria-label="بنیادی نیویگیشن" className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
          <button
            type="button"
            onClick={() => handleNavClick('all', 'top')}
            className="hover:text-stone-950 hover:underline underline-offset-8 decoration-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            تعارف
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('education', 'directory')}
            className="hover:text-stone-950 hover:underline underline-offset-8 decoration-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            تعلیم
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shops', 'directory')}
            className="hover:text-stone-950 hover:underline underline-offset-8 decoration-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            مشہور دکانیں
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('services', 'services')}
            className="hover:text-stone-950 hover:underline underline-offset-8 decoration-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ضروری خدمات
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('all', 'promotion')}
            className="hover:text-stone-950 hover:underline underline-offset-8 decoration-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            پروموشن و SEO
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAddBusiness}
            className="px-4 py-2 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            بزنس شامل کریں
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'مینو بند کریں' : 'مینو کھولیں'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-stone-700 border border-stone-200 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="موبائل نیویگیشن"
          className="md:hidden bg-[#FBF9F5] border-t border-stone-200 px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNavClick('all', 'top')}
            className="w-full text-right py-2.5 px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 rounded-lg"
          >
            تعارف
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('education', 'directory')}
            className="w-full text-right py-2.5 px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 rounded-lg"
          >
            تعلیم
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shops', 'directory')}
            className="w-full text-right py-2.5 px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 rounded-lg"
          >
            مشہور دکانیں
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('services', 'services')}
            className="w-full text-right py-2.5 px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 rounded-lg"
          >
            ضروری خدمات
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('all', 'promotion')}
            className="w-full text-right py-2.5 px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 rounded-lg"
          >
            پروموشن و SEO
          </button>
        </nav>
      )}
    </header>
  );
}

import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface PublicHeaderProps {
  brandName: string;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#projects', label: 'أعمالنا' },
  { href: '#videos', label: 'الفيديوهات' },
  { href: '#services', label: 'خدماتنا' },
  { href: '#about', label: 'من نحن' },
  { href: '#contact', label: 'تواصل معنا' },
];

export function PublicHeader({ brandName, onOpenAdmin }: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF9]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          dir="ltr"
          className="text-2xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#8A6232]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hidden md:inline-flex items-center justify-center px-5 py-2 text-xs font-medium text-white bg-[#1C1917] hover:bg-[#8A6232] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            لوحة المدير
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            className="md:hidden flex items-center justify-center w-11 h-11 text-[#1C1917] cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[#E7E5E4] bg-white px-5 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm font-medium text-[#1C1917] border-b border-[#F3F2EE]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenAdmin();
            }}
            className="mt-3 w-full py-3 bg-[#1C1917] text-white text-sm font-medium cursor-pointer"
          >
            لوحة المدير
          </button>
        </nav>
      )}
    </header>
  );
}

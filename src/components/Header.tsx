import { BookMarked, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  cartCount: number;
  activeLoansCount: number;
  onOpenDrawer: () => void;
}

export function Header({ cartCount, activeLoansCount, onOpenDrawer }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E4E1D6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded-sm"
        >
          Pustaka Nusantara
        </a>

        {/* Zone 2: 4 single-line nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]"
        >
          <a
            href="#katalog"
            className="hover:text-[#18181B] hover:underline underline-offset-4 decoration-[#1B4332] transition-colors whitespace-nowrap shrink-0"
          >
            Katalog
          </a>
          <a
            href="#koleksi-pilihan"
            className="hover:text-[#18181B] hover:underline underline-offset-4 decoration-[#1B4332] transition-colors whitespace-nowrap shrink-0"
          >
            Koleksi Pilihan
          </a>
          <a
            href="#peminjaman"
            className="hover:text-[#18181B] hover:underline underline-offset-4 decoration-[#1B4332] transition-colors whitespace-nowrap shrink-0"
          >
            Peminjaman Saya ({activeLoansCount})
          </a>
          <a
            href="#cara-pinjam"
            className="hover:text-[#18181B] hover:underline underline-offset-4 decoration-[#1B4332] transition-colors whitespace-nowrap shrink-0"
          >
            Cara Pinjam
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F5]"
          >
            <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Rak Pinjam</span>
            <span className="font-[family-name:var(--font-mono)] tabular-nums text-xs bg-white/15 px-1.5 py-0.5 rounded-sm">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile nav drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi Seluler"
          className="md:hidden border-t border-[#E4E1D6] bg-[#FAF9F5] px-4 py-3 flex flex-col gap-2 text-sm font-medium text-[#18181B]"
        >
          <a
            href="#katalog"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-2 hover:bg-[#F2F0E8] rounded-md"
          >
            Katalog Buku
          </a>
          <a
            href="#koleksi-pilihan"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-2 hover:bg-[#F2F0E8] rounded-md"
          >
            Koleksi Pilihan
          </a>
          <a
            href="#peminjaman"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-2 hover:bg-[#F2F0E8] rounded-md"
          >
            Peminjaman Saya ({activeLoansCount})
          </a>
          <a
            href="#cara-pinjam"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-2 hover:bg-[#F2F0E8] rounded-md"
          >
            Cara Pinjam
          </a>
        </nav>
      )}
    </header>
  );
}

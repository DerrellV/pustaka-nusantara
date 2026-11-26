import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BookCover } from './components/BookCover.tsx';
import { BookDetailModal } from './components/BookDetailModal.tsx';
import { BorrowDrawer } from './components/BorrowDrawer.tsx';
import { DigitalReaderModal } from './components/DigitalReaderModal.tsx';
import { Header } from './components/Header.tsx';
import { MyLoansSection } from './components/MyLoansSection.tsx';
import type {
  Book,
  BookCategory,
  BorrowCartItem,
  BorrowerProfile,
  CatalogStats,
  LoanFormat,
  LoanRecord,
  ReservationRecord,
} from './types/library.ts';

const CATEGORIES: Array<'Semua' | BookCategory> = [
  'Semua',
  'Sastra',
  'Sejarah',
  'Arsitektur',
  'Filsafat',
  'Teknologi',
  'Sains & Ekologi',
];

const HERO_IMAGE = '/src/assets/images/library_reading_hall_1795678080129.jpg';
const PROFILE_STORAGE_KEY = 'pustaka_nusantara_member_profile';

function loadSavedProfile(): BorrowerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BorrowerProfile>;
      return {
        name: parsed.name ?? 'Nadia Pramesti',
        email: parsed.email ?? 'nadia.pramesti@contoh.id',
        memberId: parsed.memberId ?? 'PN-2026-0842',
      };
    }
  } catch {
    // ignore storage failures
  }
  return {
    name: 'Nadia Pramesti',
    email: 'nadia.pramesti@contoh.id',
    memberId: 'PN-2026-0842',
  };
}

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<LoanRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [stats, setStats] = useState<CatalogStats>({
    totalTitles: 0,
    totalCopies: 0,
    availableCopies: 0,
    activeLoansCount: 0,
    reservationsCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Catalog search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | BookCategory>('Semua');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'relevansi' | 'terbaru' | 'judul' | 'populer'>('relevansi');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Borrowing cart & interactive drawers/modals
  const [cart, setCart] = useState<BorrowCartItem[]>([]);
  const [profile, setProfile] = useState<BorrowerProfile>(loadSavedProfile);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submittingBorrow, setSubmittingBorrow] = useState(false);
  const [borrowError, setBorrowError] = useState<string | null>(null);
  const [receiptLoans, setReceiptLoans] = useState<LoanRecord[] | null>(null);
  const [busyLoanId, setBusyLoanId] = useState<string | null>(null);

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readerLoan, setReaderLoan] = useState<LoanRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const catalogRef = useRef<HTMLElement | null>(null);
  const catalogInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [booksRes, loansRes] = await Promise.all([
        fetch('/api/books'),
        fetch('/api/loans'),
      ]);
      if (!booksRes.ok || !loansRes.ok) {
        throw new Error('Gagal memuat data katalog perpustakaan.');
      }
      const booksData = (await booksRes.json()) as { books: Book[]; stats: CatalogStats };
      const loansData = (await loansRes.json()) as {
        loans: LoanRecord[];
        reservations: ReservationRecord[];
        stats: CatalogStats;
      };
      setBooks(booksData.books);
      setLoans(loansData.loans);
      setReservations(loansData.reservations);
      setStats(loansData.stats);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungkan server.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const updateProfile = (next: BorrowerProfile) => {
    setProfile(next);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  // Filtered & sorted catalog
  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...books];

    if (selectedCategory !== 'Semua') {
      list = list.filter((b) => b.category === selectedCategory);
    }
    if (availableOnly) {
      list = list.filter((b) => b.availableCopies > 0);
    }
    if (q) {
      list = list.filter((b) => {
        const haystack = [
          b.title,
          b.subtitle,
          b.author,
          b.category,
          b.isbn,
          b.callNumber,
          b.publisher,
          b.synopsis,
          ...b.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    if (sortBy === 'terbaru') {
      list.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'id'));
    } else if (sortBy === 'judul') {
      list.sort((a, b) => a.title.localeCompare(b.title, 'id'));
    } else if (sortBy === 'populer') {
      list.sort((a, b) => b.borrowCount - a.borrowCount);
    } else {
      list.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || b.borrowCount - a.borrowCount,
      );
    }
    return list;
  }, [books, searchQuery, selectedCategory, availableOnly, sortBy]);

  const featuredBooks = useMemo(
    () => books.filter((b) => b.featured).slice(0, 4),
    [books],
  );

  const activeBorrowedBookIds = useMemo(
    () => new Set(loans.filter((l) => l.status === 'aktif').map((l) => l.bookId)),
    [loans],
  );

  const reservedBookIds = useMemo(
    () => new Set(reservations.map((r) => r.bookId)),
    [reservations],
  );

  const cartBookIds = useMemo(() => new Set(cart.map((c) => c.bookId)), [cart]);

  const addToCart = (
    book: Book,
    durationDays: 7 | 14 | 21 = 14,
    format: LoanFormat = 'digital',
  ) => {
    if (activeBorrowedBookIds.has(book.id)) {
      showToast(`"${book.title}" sedang Anda pinjam saat ini.`);
      return;
    }
    if (cartBookIds.has(book.id)) {
      setReceiptLoans(null);
      setDrawerOpen(true);
      return;
    }
    if (cart.length >= 5) {
      showToast('Maksimal 5 buku dalam satu kali peminjaman.');
      return;
    }
    if (book.availableCopies <= 0) {
      showToast(`Stok "${book.title}" sedang habis. Anda dapat mengajukan antrean.`);
      return;
    }
    setReceiptLoans(null);
    setCart((prev) => [...prev, { bookId: book.id, durationDays, format }]);
    showToast(`"${book.title}" ditambahkan ke Rak Pinjam.`);
  };

  const updateCartItem = (
    bookId: string,
    updates: Partial<Pick<BorrowCartItem, 'durationDays' | 'format'>>,
  ) => {
    setCart((prev) =>
      prev.map((item) => (item.bookId === bookId ? { ...item, ...updates } : item)),
    );
  };

  const removeFromCart = (bookId: string) => {
    setCart((prev) => prev.filter((item) => item.bookId !== bookId));
  };

  const submitBorrow = async () => {
    setSubmittingBorrow(true);
    setBorrowError(null);
    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowerName: profile.name,
          borrowerEmail: profile.email,
          memberId: profile.memberId,
          items: cart,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        createdLoans?: LoanRecord[];
        books?: Book[];
        loans?: LoanRecord[];
        stats?: CatalogStats;
      };

      if (!res.ok) {
        setBorrowError(data.error ?? 'Gagal memproses peminjaman.');
        return;
      }

      if (data.books) setBooks(data.books);
      if (data.loans) setLoans(data.loans);
      if (data.stats) setStats(data.stats);
      setCart([]);
      setReceiptLoans(data.createdLoans ?? null);
      showToast('Peminjaman buku berhasil dicatat.');
    } catch {
      setBorrowError('Terjadi gangguan koneksi saat mengirim data peminjaman.');
    } finally {
      setSubmittingBorrow(false);
    }
  };

  const handleReturnLoan = async (loanId: string) => {
    setBusyLoanId(loanId);
    try {
      const res = await fetch(`/api/loans/${loanId}/return`, { method: 'POST' });
      const data = (await res.json()) as {
        error?: string;
        books?: Book[];
        loans?: LoanRecord[];
        stats?: CatalogStats;
      };
      if (!res.ok) {
        showToast(data.error ?? 'Gagal mengembalikan buku.');
        return;
      }
      if (data.books) setBooks(data.books);
      if (data.loans) setLoans(data.loans);
      if (data.stats) setStats(data.stats);
      showToast('Buku berhasil dikembalikan. Stok katalog telah diperbarui.');
    } catch {
      showToast('Gagal menghubungi server untuk pengembalian.');
    } finally {
      setBusyLoanId(null);
    }
  };

  const handleExtendLoan = async (loanId: string) => {
    setBusyLoanId(loanId);
    try {
      const res = await fetch(`/api/loans/${loanId}/extend`, { method: 'POST' });
      const data = (await res.json()) as {
        error?: string;
        books?: Book[];
        loans?: LoanRecord[];
        stats?: CatalogStats;
      };
      if (!res.ok) {
        showToast(data.error ?? 'Gagal memperpanjang masa pinjam.');
        return;
      }
      if (data.books) setBooks(data.books);
      if (data.loans) setLoans(data.loans);
      if (data.stats) setStats(data.stats);
      showToast('Masa pinjam berhasil diperpanjang 7 hari.');
    } catch {
      showToast('Gagal menghubungi server untuk perpanjangan.');
    } finally {
      setBusyLoanId(null);
    }
  };

  const handleReserveBook = async (book: Book) => {
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          borrowerName: profile.name,
          borrowerEmail: profile.email,
          memberId: profile.memberId,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        reservations?: ReservationRecord[];
        stats?: CatalogStats;
      };
      if (!res.ok) {
        showToast(data.error ?? 'Gagal mengajukan antrean.');
        return;
      }
      if (data.reservations) setReservations(data.reservations);
      if (data.stats) setStats(data.stats);
      showToast(`Antrean untuk "${book.title}" berhasil dibuat.`);
    } catch {
      showToast('Gagal mengajukan antrean reservasi.');
    }
  };

  const handleCancelReservation = async (reservationId: string) => {
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as {
        reservations?: ReservationRecord[];
        stats?: CatalogStats;
      };
      if (res.ok) {
        if (data.reservations) setReservations(data.reservations);
        if (data.stats) setStats(data.stats);
        showToast('Antrean reservasi telah dibatalkan.');
      }
    } catch {
      showToast('Gagal membatalkan antrean.');
    }
  };

  const jumpToCatalogWithCategory = (category: 'Semua' | BookCategory) => {
    setSelectedCategory(category);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    catalogInputRef.current?.focus({ preventScroll: true });
  };

  const resetCatalogFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setAvailableOnly(false);
    setSortBy('relevansi');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'Semua' || availableOnly;

  const readerBook = readerLoan
    ? books.find((b) => b.id === readerLoan.bookId) ?? null
    : null;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#18181B]">
      <Header
        cartCount={cart.length}
        activeLoansCount={stats.activeLoansCount}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Column: Editorial Headline + Direct Catalog Search */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-medium tracking-wider uppercase text-[#52525B]">
                  Perpustakaan Digital · Sirkulasi Daring
                </p>
                <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold tracking-tight text-[#18181B] leading-[1.1] text-balance">
                  Temukan dan pinjam buku bermutu dalam hitungan detik.
                </h1>
                <p className="mt-4 text-base sm:text-lg text-[#52525B] max-w-2xl leading-relaxed">
                  Telusuri katalog lengkap berdasarkan judul, penulis, subjek, atau nomor panggil. Pinjam versi e-book untuk dibaca langsung atau reservasi pengambilan fisik tanpa antre.
                </p>

                {/* Primary Hero Search Form */}
                <form
                  onSubmit={handleHeroSearchSubmit}
                  className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-2xl"
                >
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari judul, penulis, subjek, atau ISBN..."
                      aria-label="Cari katalog buku"
                      className="w-full h-12 pl-10 pr-4 bg-white border border-[#E4E1D6] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-6 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Cari Katalog
                  </button>
                </form>

                {/* Quick Subject Filter Links */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#52525B]">
                  <span>Jelajah cepat:</span>
                  {(['Sastra', 'Arsitektur', 'Sejarah', 'Filsafat', 'Teknologi'] as BookCategory[]).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => jumpToCatalogWithCategory(cat)}
                        className="font-medium text-[#18181B] hover:text-[#1B4332] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {cat}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Right Column: Full-height Editorial Reading Room Photo */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] bg-[#EBE8DF] border border-[#E4E1D6] rounded-md overflow-hidden">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Ruang baca utama Pustaka Nusantara dengan pencahayaan alami dan rak buku kayu"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full lg:absolute lg:inset-0 object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-8 text-center bg-[#EBE8DF]">
                      <p className="font-[family-name:var(--font-display)] text-lg text-[#52525B]">
                        Ruang Baca Utama Pustaka Nusantara
                      </p>
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-xs text-[#52525B] italic">
                  Ruang Baca Utama · Terbuka untuk akses digital 24 jam dan layanan sirkulasi harian.
                </p>
              </div>
            </div>

            {/* Full-width 4-column Operational Utility Strip */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E4E1D6] rounded-md divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1D6]">
              <div className="p-4 sm:p-5">
                <p className="text-xs text-[#52525B]">Koleksi Katalog</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#18181B] tabular-nums">
                  {stats.totalTitles} Judul
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-[#52525B]">Siap Dipinjam</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#1B4332] tabular-nums">
                  {stats.availableCopies} / {stats.totalCopies} Eksemplar
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-[#52525B]">Pinjaman Aktif Anda</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#18181B] tabular-nums">
                  {stats.activeLoansCount} Buku
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-[#52525B]">Durasi Pinjam Standar</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#18181B] tabular-nums">
                  7 – 21 Hari
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Search & Discovery Section */}
        <section
          id="katalog"
          ref={catalogRef}
          className="py-14 sm:py-16 border-t border-[#E4E1D6]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#52525B]">
                  Pencarian Katalog Induk
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B]">
                  Telusuri Koleksi Buku
                </h2>
              </div>

              <p className="text-sm text-[#52525B] tabular-nums">
                Menampilkan <strong className="text-[#18181B]">{filteredBooks.length}</strong> dari{' '}
                {books.length} judul
              </p>
            </div>

            {/* Search & Multi-Faceted Filter Toolbar */}
            <div className="mt-6 bg-white border border-[#E4E1D6] rounded-md p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row gap-3">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={catalogInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik judul, nama penulis, kata kunci topik, nomor panggil, atau ISBN..."
                    aria-label="Filter katalog buku"
                    className="w-full h-10 pl-10 pr-9 bg-[#FAF9F5] border border-[#E4E1D6] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus kata kunci pencarian"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52525B] hover:text-[#18181B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Secondary Controls: Available Only, Sort, View Switch */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAvailableOnly((prev) => !prev)}
                    aria-pressed={availableOnly}
                    className={`inline-flex items-center gap-2 h-10 px-3.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      availableOnly
                        ? 'bg-[#EBF3EE] border-[#1B4332]/30 text-[#1B4332]'
                        : 'bg-[#FAF9F5] border-[#E4E1D6] text-[#18181B] hover:bg-[#F2F0E8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tersedia Saja</span>
                  </button>

                  <label className="inline-flex items-center gap-2 h-10 px-3 bg-[#FAF9F5] border border-[#E4E1D6] rounded-md text-xs text-[#52525B]">
                    <span className="whitespace-nowrap">Urutkan:</span>
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as 'relevansi' | 'terbaru' | 'judul' | 'populer',
                        )
                      }
                      className="bg-transparent font-medium text-[#18181B] focus:outline-none cursor-pointer"
                    >
                      <option value="relevansi">Relevansi</option>
                      <option value="terbaru">Terbitan Terbaru</option>
                      <option value="judul">Judul (A–Z)</option>
                      <option value="populer">Paling Sering Dipinjam</option>
                    </select>
                  </label>

                  <div
                    role="group"
                    aria-label="Mode tampilan katalog"
                    className="inline-flex items-center p-1 bg-[#F2F0E8] border border-[#E4E1D6] rounded-md h-10"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Tampilan grid sampul"
                      aria-pressed={viewMode === 'grid'}
                      className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
                        viewMode === 'grid'
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      aria-label="Tampilan daftar tabel"
                      aria-pressed={viewMode === 'table'}
                      className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
                        viewMode === 'table'
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Filter Bar */}
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#E4E1D6] overflow-x-auto">
                <div className="flex items-center gap-1.5 py-0.5">
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#18181B] text-white'
                            : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetCatalogFilters}
                    className="text-xs font-medium text-[#1B4332] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Atur Ulang Filter
                  </button>
                )}
              </div>
            </div>

            {/* Catalog Results */}
            <div className="mt-8">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#E4E1D6] rounded-md p-5 space-y-4 animate-pulse"
                    >
                      <div className="aspect-[3/4] bg-[#EBE8DF] rounded-sm" />
                      <div className="h-4 bg-[#EBE8DF] rounded-sm w-2/3" />
                      <div className="h-3 bg-[#EBE8DF] rounded-sm w-1/2" />
                    </div>
                  ))}
                </div>
              ) : fetchError ? (
                <div className="bg-white border border-[#E4E1D6] rounded-md p-10 text-center space-y-3">
                  <p className="text-base font-medium text-[#9A3412]">{fetchError}</p>
                  <button
                    type="button"
                    onClick={fetchInitialData}
                    className="px-4 py-2 bg-[#18181B] text-white text-sm font-medium rounded-md cursor-pointer"
                  >
                    Muat Ulang Katalog
                  </button>
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="bg-white border border-[#E4E1D6] rounded-md p-12 text-center space-y-3">
                  <p className="font-[family-name:var(--font-display)] text-xl font-medium text-[#18181B]">
                    Tidak ada buku yang sesuai dengan pencarian Anda
                  </p>
                  <p className="text-sm text-[#52525B] max-w-md mx-auto">
                    Coba gunakan kata kunci yang lebih umum atau hapus sebagian filter kategori dan ketersediaan.
                  </p>
                  <button
                    type="button"
                    onClick={resetCatalogFilters}
                    className="mt-2 inline-flex items-center px-4 py-2 bg-[#1B4332] text-white text-sm font-medium rounded-md hover:bg-[#143326] transition-colors cursor-pointer"
                  >
                    Tampilkan Semua Koleksi
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {filteredBooks.map((book) => {
                    const isAvailable = book.availableCopies > 0;
                    const inCart = cartBookIds.has(book.id);
                    const isBorrowedActive = activeBorrowedBookIds.has(book.id);
                    const isReserved = reservedBookIds.has(book.id);

                    return (
                      <article
                        key={book.id}
                        className="group bg-white border border-[#E4E1D6] rounded-md p-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedBook(book)}
                            className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded-sm"
                          >
                            <BookCover
                              title={book.title}
                              author={book.author}
                              category={book.category}
                              callNumber={book.callNumber}
                              coverImage={book.coverImage}
                              clothColor={book.clothColor}
                            />
                          </button>

                          {/* Unboxed metadata with typographic separators */}
                          <div className="mt-4 flex items-center gap-2 text-xs text-[#52525B]">
                            <span>{book.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-[family-name:var(--font-mono)] tabular-nums">
                              {book.year}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-[family-name:var(--font-mono)] truncate">
                              {book.callNumber}
                            </span>
                          </div>

                          <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B] leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedBook(book)}
                              className="text-left hover:text-[#1B4332] transition-colors cursor-pointer"
                            >
                              {book.title}
                            </button>
                          </h3>
                          <p className="mt-1 text-sm text-[#52525B]">{book.author}</p>
                          <p className="mt-2.5 text-xs text-[#52525B] line-clamp-2 leading-relaxed">
                            {book.synopsis}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#E4E1D6] flex items-center justify-between gap-3">
                          <span
                            className={`text-xs font-medium tabular-nums ${
                              isAvailable ? 'text-[#1B4332]' : 'text-[#9A3412]'
                            }`}
                          >
                            {isAvailable
                              ? `Tersedia · ${book.availableCopies} eks.`
                              : 'Habis · Antrean'}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setSelectedBook(book)}
                              className="px-3 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Detail
                            </button>

                            {isBorrowedActive ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#EBF3EE] text-[#1B4332] rounded-md whitespace-nowrap">
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Dipinjam</span>
                              </span>
                            ) : isAvailable ? (
                              <button
                                type="button"
                                onClick={() => addToCart(book)}
                                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                                  inCart
                                    ? 'bg-[#EBF3EE] text-[#1B4332] border border-[#1B4332]/20'
                                    : 'bg-[#1B4332] hover:bg-[#143326] text-white'
                                }`}
                              >
                                {inCart ? 'Di Rak Pinjam' : 'Pinjam'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isReserved}
                                onClick={() => handleReserveBook(book)}
                                className="px-3.5 py-1.5 text-xs font-medium bg-[#18181B] hover:bg-[#27272A] disabled:bg-[#F2F0E8] disabled:text-[#52525B] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {isReserved ? 'Dalam Antrean' : 'Antre'}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* Archival Table View */
                <div className="bg-white border border-[#E4E1D6] rounded-md overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E4E1D6] text-xs font-medium text-[#52525B]">
                        <th className="py-3.5 px-5">Nomor Panggil</th>
                        <th className="py-3.5 px-5">Judul & Penulis</th>
                        <th className="py-3.5 px-5">Kategori</th>
                        <th className="py-3.5 px-5">Tahun</th>
                        <th className="py-3.5 px-5">Ketersediaan</th>
                        <th className="py-3.5 px-5 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E1D6]">
                      {filteredBooks.map((book) => {
                        const isAvailable = book.availableCopies > 0;
                        const inCart = cartBookIds.has(book.id);
                        const isBorrowedActive = activeBorrowedBookIds.has(book.id);
                        const isReserved = reservedBookIds.has(book.id);

                        return (
                          <tr key={book.id} className="hover:bg-[#FAF9F5]">
                            <td className="py-3.5 px-5 font-[family-name:var(--font-mono)] text-xs text-[#52525B] whitespace-nowrap">
                              {book.callNumber}
                            </td>
                            <td className="py-3.5 px-5">
                              <button
                                type="button"
                                onClick={() => setSelectedBook(book)}
                                className="font-semibold text-[#18181B] hover:text-[#1B4332] text-left cursor-pointer"
                              >
                                {book.title}
                              </button>
                              <p className="text-xs text-[#52525B]">{book.author}</p>
                            </td>
                            <td className="py-3.5 px-5 text-xs text-[#52525B] whitespace-nowrap">
                              {book.category}
                            </td>
                            <td className="py-3.5 px-5 font-[family-name:var(--font-mono)] text-xs text-[#52525B] tabular-nums whitespace-nowrap">
                              {book.year}
                            </td>
                            <td className="py-3.5 px-5 text-xs font-medium tabular-nums whitespace-nowrap">
                              <span
                                className={
                                  isAvailable ? 'text-[#1B4332]' : 'text-[#9A3412]'
                                }
                              >
                                {book.availableCopies} / {book.totalCopies} tersedia
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedBook(book)}
                                  className="px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md cursor-pointer"
                                >
                                  Detail
                                </button>
                                {isBorrowedActive ? (
                                  <span className="text-xs font-medium text-[#1B4332]">
                                    Dipinjam
                                  </span>
                                ) : isAvailable ? (
                                  <button
                                    type="button"
                                    onClick={() => addToCart(book)}
                                    className="px-3 py-1.5 text-xs font-medium bg-[#1B4332] hover:bg-[#143326] text-white rounded-md cursor-pointer"
                                  >
                                    {inCart ? 'Di Rak Pinjam' : 'Pinjam'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isReserved}
                                    onClick={() => handleReserveBook(book)}
                                    className="px-3 py-1.5 text-xs font-medium bg-[#18181B] text-white disabled:opacity-50 rounded-md cursor-pointer"
                                  >
                                    {isReserved ? 'Antre' : 'Reservasi'}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Curated Featured Collection Section */}
        <section
          id="koleksi-pilihan"
          className="py-16 sm:py-20 border-t border-[#E4E1D6] bg-[#F2F0E8]/60"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#52525B]">
                  Rekomendasi Pustakawan
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B]">
                  Koleksi Pilihan Bulan Ini
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToCatalogWithCategory('Semua')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] hover:underline underline-offset-4 self-start md:self-auto cursor-pointer"
              >
                <span>Lihat seluruh katalog</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredBooks.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBook(book)}
                  className="group text-left bg-white border border-[#E4E1D6] rounded-md p-4 hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                >
                  <BookCover
                    title={book.title}
                    author={book.author}
                    category={book.category}
                    callNumber={book.callNumber}
                    coverImage={book.coverImage}
                    clothColor={book.clothColor}
                  />
                  <p className="mt-3.5 text-xs text-[#52525B]">
                    {book.category} · {book.pages} hlm
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold text-[#18181B] group-hover:text-[#1B4332] transition-colors">
                    {book.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">{book.author}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* My Loans & Reservations Section */}
        <MyLoansSection
          loans={loans}
          reservations={reservations}
          busyLoanId={busyLoanId}
          onExtendLoan={handleExtendLoan}
          onReturnLoan={handleReturnLoan}
          onCancelReservation={handleCancelReservation}
          onOpenReader={(loan) => setReaderLoan(loan)}
        />

        {/* How to Borrow Section */}
        <section
          id="cara-pinjam"
          className="py-16 sm:py-20 border-t border-[#E4E1D6] bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-wider text-[#52525B]">
                Panduan Layanan
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B]">
                Alur Peminjaman Buku Online
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#E4E1D6] pt-8">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#1B4332] font-medium">
                  01. Telusuri Katalog
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B]">
                  Cari & Pratinjau Buku
                </h3>
                <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                  Gunakan kolom pencarian atau saring berdasarkan subjek. Buka detail buku untuk membaca sinopsis, daftar isi, dan bab pembuka sebelum meminjam.
                </p>
              </div>

              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#1B4332] font-medium">
                  02. Atur Rak Pinjam
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B]">
                  Pilih Format & Durasi
                </h3>
                <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                  Tambahkan hingga 5 buku ke Rak Pinjam, pilih akses E-Book digital atau pengambilan buku fisik, serta tentukan durasi pinjam 7, 14, atau 21 hari.
                </p>
              </div>

              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[#1B4332] font-medium">
                  03. Kelola Sirkulasi
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B]">
                  Baca, Perpanjang, Kembalikan
                </h3>
                <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                  Baca buku digital langsung di peramban. Perlu waktu tambahan? Perpanjang masa pinjam satu kali (+7 hari) atau kembalikan kapan saja dari halaman Peminjaman Saya.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-[#E4E1D6] bg-[#FAF9F5] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#52525B]">
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#18181B]">
              Pustaka Nusantara
            </p>
            <p className="mt-1">
              Layanan Ruang Baca: Senin–Sabtu 08.00–20.00 WIB · Katalog Daring 24 Jam
            </p>
          </div>
          <div className="flex items-center gap-6">
            <a href="#katalog" className="hover:text-[#18181B]">
              Katalog
            </a>
            <a href="#peminjaman" className="hover:text-[#18181B]">
              Peminjaman Saya
            </a>
            <a href="#cara-pinjam" className="hover:text-[#18181B]">
              Panduan
            </a>
          </div>
        </div>
      </footer>

      {/* Detail Modal */}
      <BookDetailModal
        book={selectedBook}
        inCart={selectedBook ? cartBookIds.has(selectedBook.id) : false}
        isBorrowedActive={selectedBook ? activeBorrowedBookIds.has(selectedBook.id) : false}
        isReserved={selectedBook ? reservedBookIds.has(selectedBook.id) : false}
        onClose={() => setSelectedBook(null)}
        onAddToCart={addToCart}
        onReserve={handleReserveBook}
      />

      {/* Borrowing Bag Drawer */}
      <BorrowDrawer
        open={drawerOpen}
        cart={cart}
        books={books}
        profile={profile}
        submitting={submittingBorrow}
        errorMsg={borrowError}
        receiptLoans={receiptLoans}
        onClose={() => {
          setDrawerOpen(false);
          setBorrowError(null);
        }}
        onUpdateCartItem={updateCartItem}
        onRemoveFromCart={removeFromCart}
        onUpdateProfile={updateProfile}
        onSubmitBorrow={submitBorrow}
        onClearReceipt={() => setReceiptLoans(null)}
        onOpenReader={(loan) => setReaderLoan(loan)}
      />

      {/* Digital Reader Modal */}
      <DigitalReaderModal
        loan={readerLoan}
        book={readerBook}
        onClose={() => setReaderLoan(null)}
      />

      {/* Non-intrusive Status Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#18181B] text-white px-4 py-3 rounded-md shadow-lg flex items-center justify-between gap-4 text-xs font-medium"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

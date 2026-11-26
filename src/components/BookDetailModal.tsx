import { useEffect, useState } from 'react';
import { BookOpen, Check, Clock, X } from 'lucide-react';
import type { Book, LoanFormat } from '../types/library.ts';
import { BookCover } from './BookCover.tsx';

interface BookDetailModalProps {
  book: Book | null;
  inCart: boolean;
  isBorrowedActive: boolean;
  isReserved: boolean;
  onClose: () => void;
  onAddToCart: (book: Book, durationDays: 7 | 14 | 21, format: LoanFormat) => void;
  onReserve: (book: Book) => void;
}

export function BookDetailModal({
  book,
  inCart,
  isBorrowedActive,
  isReserved,
  onClose,
  onAddToCart,
  onReserve,
}: BookDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'ringkasan' | 'pratinjau'>('ringkasan');
  const [durationDays, setDurationDays] = useState<7 | 14 | 21>(14);
  const [format, setFormat] = useState<LoanFormat>('digital');

  useEffect(() => {
    setActiveTab('ringkasan');
    setDurationDays(14);
    setFormat('digital');
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const isAvailable = book.availableCopies > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-book-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF9F5] border border-[#E4E1D6] rounded-lg shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Strip */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E4E1D6]">
          <div className="flex items-center gap-2 text-xs text-[#52525B] font-[family-name:var(--font-mono)]">
            <span>{book.callNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{book.shelfLocation}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail buku"
            className="p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Cover + Accession Metadata */}
          <div className="md:col-span-4 space-y-5">
            <BookCover
              title={book.title}
              author={book.author}
              category={book.category}
              callNumber={book.callNumber}
              coverImage={book.coverImage}
              clothColor={book.clothColor}
              size="lg"
            />

            <dl className="border-t border-[#E4E1D6] divide-y divide-[#E4E1D6] text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#52525B]">ISBN</dt>
                <dd className="font-[family-name:var(--font-mono)] text-[#18181B] tabular-nums">
                  {book.isbn}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#52525B]">Penerbit</dt>
                <dd className="text-right text-[#18181B] font-medium">{book.publisher}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#52525B]">Tahun Terbit</dt>
                <dd className="font-[family-name:var(--font-mono)] text-[#18181B] tabular-nums">
                  {book.year}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#52525B]">Tebal</dt>
                <dd className="font-[family-name:var(--font-mono)] text-[#18181B] tabular-nums">
                  {book.pages} hlm
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#52525B]">Bahasa</dt>
                <dd className="text-[#18181B]">{book.language}</dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Title, Tabs, Synopsis/Excerpt, Borrowing Controls */}
          <div className="md:col-span-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#52525B]">
                {book.category} · {book.borrowCount} kali dipinjam
              </p>
              <h2
                id="detail-book-title"
                className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B] leading-tight"
              >
                {book.title}
              </h2>
              <p className="mt-1 text-base text-[#52525B]">{book.subtitle}</p>
              <p className="mt-2 text-sm font-medium text-[#18181B]">Oleh {book.author}</p>

              {/* Segmented Tab Switch */}
              <div className="mt-6 inline-flex items-center gap-1 p-1 bg-[#F2F0E8] rounded-md border border-[#E4E1D6]">
                <button
                  type="button"
                  onClick={() => setActiveTab('ringkasan')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'ringkasan'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  Ringkasan & Daftar Isi
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pratinjau')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'pratinjau'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pratinjau Baca</span>
                </button>
              </div>

              {activeTab === 'ringkasan' ? (
                <div className="mt-5 space-y-5">
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#27272A]">
                    {book.synopsis}
                  </p>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-2.5">
                      Pokok Bahasan
                    </h3>
                    <ul className="space-y-2 border-t border-[#E4E1D6] pt-3">
                      {book.tableOfContents.map((item, idx) => (
                        <li
                          key={item}
                          className="text-sm text-[#27272A] flex items-baseline gap-3"
                        >
                          <span className="font-[family-name:var(--font-mono)] text-xs text-[#52525B] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-[#52525B]">
                    Subjek: {book.tags.join(' · ')}
                  </p>
                </div>
              ) : (
                <div className="mt-5 bg-white border border-[#E4E1D6] rounded-md p-5 sm:p-6 space-y-4">
                  {book.excerpt.map((chap) => (
                    <article key={chap.title} className="space-y-3">
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B]">
                        {chap.title}
                      </h3>
                      <div className="text-[15px] leading-[1.75] text-[#27272A] whitespace-pre-line first-letter:font-[family-name:var(--font-display)] first-letter:text-4xl first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#1B4332]">
                        {chap.content}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Borrowing Module */}
            <div className="mt-8 pt-6 border-t border-[#E4E1D6] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#52525B]">Status Ketersediaan</p>
                  <p
                    className={`mt-0.5 text-sm font-semibold tabular-nums ${
                      isAvailable ? 'text-[#1B4332]' : 'text-[#9A3412]'
                    }`}
                  >
                    {isAvailable
                      ? `Tersedia — ${book.availableCopies} dari ${book.totalCopies} eksemplar`
                      : `Sedang dipinjam semua (0 dari ${book.totalCopies} tersedia)`}
                  </p>
                </div>

                {isAvailable && !isBorrowedActive && (
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs text-[#52525B] flex items-center gap-2">
                      <span>Format:</span>
                      <select
                        value={format}
                        onChange={(e) => setFormat(e.target.value as LoanFormat)}
                        className="bg-white border border-[#E4E1D6] rounded-md px-2.5 py-1.5 text-xs font-medium text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                      >
                        <option value="digital">Baca Digital (E-Book)</option>
                        <option value="fisik">Ambil Buku Fisik</option>
                      </select>
                    </label>

                    <label className="text-xs text-[#52525B] flex items-center gap-2">
                      <span>Durasi:</span>
                      <select
                        value={durationDays}
                        onChange={(e) =>
                          setDurationDays(Number(e.target.value) as 7 | 14 | 21)
                        }
                        className="bg-white border border-[#E4E1D6] rounded-md px-2.5 py-1.5 text-xs font-medium text-[#18181B] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                      >
                        <option value={7}>7 Hari</option>
                        <option value={14}>14 Hari</option>
                        <option value={21}>21 Hari</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {isBorrowedActive ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#EBF3EE] text-[#1B4332] text-sm font-medium rounded-md">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Sedang Anda Pinjam — Lihat di Peminjaman Saya</span>
                  </div>
                ) : isAvailable ? (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(book, durationDays, format);
                      onClose();
                    }}
                    disabled={inCart}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      inCart
                        ? 'bg-[#EBF3EE] text-[#1B4332] border border-[#1B4332]/20 cursor-default'
                        : 'bg-[#1B4332] hover:bg-[#143326] text-white'
                    }`}
                  >
                    {inCart ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Sudah di Rak Pinjam</span>
                      </>
                    ) : (
                      <span>Tambahkan ke Rak Pinjam</span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReserve(book)}
                    disabled={isReserved}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isReserved
                        ? 'bg-[#F2F0E8] text-[#52525B] cursor-default'
                        : 'bg-[#18181B] hover:bg-[#27272A] text-white'
                    }`}
                  >
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    <span>{isReserved ? 'Sudah Masuk Antrean' : 'Ajukan Antrean Reservasi'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

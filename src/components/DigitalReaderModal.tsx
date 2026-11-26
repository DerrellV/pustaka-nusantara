import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import type { Book, LoanRecord } from '../types/library.ts';

interface DigitalReaderModalProps {
  loan: LoanRecord | null;
  book: Book | null;
  onClose: () => void;
}

export function DigitalReaderModal({ loan, book, onClose }: DigitalReaderModalProps) {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [fontSize, setFontSize] = useState<15 | 17 | 19>(17);

  useEffect(() => {
    setChapterIdx(0);
  }, [loan?.id]);

  useEffect(() => {
    if (!loan) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [loan, onClose]);

  if (!loan || !book) return null;

  const chapters = book.excerpt.length > 0 ? book.excerpt : [{ title: book.title, content: book.synopsis }];
  const currentChapter = chapters[Math.min(chapterIdx, chapters.length - 1)];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#FAF9F5] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-book-title"
    >
      {/* Reader Top Bar */}
      <header className="px-4 sm:px-8 py-3.5 border-b border-[#E4E1D6] bg-white flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#52525B] truncate">
            {loan.loanCode} · E-Book Aktif
          </p>
          <h2
            id="reader-book-title"
            className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold text-[#18181B] truncate"
          >
            {book.title} — {book.author}
          </h2>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center border border-[#E4E1D6] rounded-md bg-[#FAF9F5]">
            <button
              type="button"
              onClick={() =>
                setFontSize((prev) => (prev === 19 ? 17 : prev === 17 ? 15 : 15))
              }
              aria-label="Perkecil ukuran huruf"
              className="p-2 text-[#52525B] hover:text-[#18181B] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-[family-name:var(--font-mono)] tabular-nums text-[#18181B]">
              {fontSize}px
            </span>
            <button
              type="button"
              onClick={() =>
                setFontSize((prev) => (prev === 15 ? 17 : prev === 17 ? 19 : 19))
              }
              aria-label="Perbesar ukuran huruf"
              className="p-2 text-[#52525B] hover:text-[#18181B] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#F2F0E8] hover:bg-[#E4E1D6] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Tutup Pembaca</span>
          </button>
        </div>
      </header>

      {/* Reading Canvas */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-10 sm:py-14">
        <article className="max-w-2xl mx-auto">
          <p className="text-xs font-[family-name:var(--font-mono)] uppercase tracking-widest text-[#52525B]">
            Bagian {String(chapterIdx + 1).padStart(2, '0')} dari{' '}
            {String(chapters.length).padStart(2, '0')}
          </p>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B] leading-tight">
            {currentChapter.title}
          </h3>
          <div className="mt-4 mb-8 h-px bg-[#E4E1D6]" />

          <div
            style={{ fontSize: `${fontSize}px` }}
            className="leading-[1.85] text-[#27272A] whitespace-pre-line first-letter:font-[family-name:var(--font-display)] first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#1B4332]"
          >
            {currentChapter.content}
          </div>
        </article>
      </div>

      {/* Chapter Navigation Footer */}
      <footer className="px-4 sm:px-8 py-4 border-t border-[#E4E1D6] bg-white">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={chapterIdx === 0}
            onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#F2F0E8] hover:bg-[#E4E1D6] disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Bab Sebelumnya</span>
          </button>

          <span className="text-xs font-[family-name:var(--font-mono)] text-[#52525B] tabular-nums">
            Halaman Pratinjau · {chapterIdx + 1} / {chapters.length}
          </span>

          <button
            type="button"
            disabled={chapterIdx >= chapters.length - 1}
            onClick={() => setChapterIdx((i) => Math.min(chapters.length - 1, i + 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#F2F0E8] hover:bg-[#E4E1D6] disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
          >
            <span>Bab Berikutnya</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}

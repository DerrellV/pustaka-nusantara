import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  title: string;
  author: string;
  category: string;
  callNumber: string;
  coverImage: string | null;
  clothColor: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BookCover({
  title,
  author,
  category,
  callNumber,
  coverImage,
  clothColor,
  size = 'md',
}: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(coverImage) && !imgFailed;

  if (showImage && coverImage) {
    return (
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#EBE8DF] border border-[#E4E1D6] rounded-sm">
        <img
          src={coverImage}
          alt={`Sampul buku ${title} karya ${author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
        {/* Subtle book spine crease on left edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/20 via-black/5 to-transparent"
        />
      </div>
    );
  }

  // Museum-grade archival cloth-bound cover fallback / design
  const titleSizeClass =
    size === 'sm'
      ? 'text-xs leading-snug'
      : size === 'lg'
        ? 'text-xl sm:text-2xl leading-tight'
        : 'text-base leading-snug';

  return (
    <div
      style={{ backgroundColor: clothColor }}
      className="relative w-full aspect-[3/4] overflow-hidden rounded-sm border border-black/15 p-4 sm:p-5 flex flex-col justify-between text-[#FAF9F5] select-none"
    >
      {/* Subtle spine groove */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/30 via-black/10 to-transparent border-r border-white/10"
      />
      {/* Hairline inner frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 left-4 border border-[#FAF9F5]/20 rounded-[1px]"
      />

      <div className="relative pl-2 flex items-center justify-between gap-2 text-[10px] tracking-widest uppercase text-[#FAF9F5]/70 font-[family-name:var(--font-mono)]">
        <span className="truncate">{category}</span>
        <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-65" aria-hidden="true" />
      </div>

      <div className="relative pl-2 my-auto py-3">
        <p className={`font-[family-name:var(--font-display)] font-semibold tracking-tight text-[#FAF9F5] ${titleSizeClass}`}>
          {title}
        </p>
        <div className="mt-2.5 w-8 h-px bg-[#FAF9F5]/35" />
        <p className="mt-2 text-xs text-[#FAF9F5]/80 font-medium truncate">
          {author}
        </p>
      </div>

      <div className="relative pl-2 flex items-center justify-between text-[10px] font-[family-name:var(--font-mono)] text-[#FAF9F5]/65">
        <span className="truncate">{callNumber}</span>
        <span>PN</span>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import type {
  Book,
  BorrowCartItem,
  BorrowerProfile,
  LoanFormat,
  LoanRecord,
} from '../types/library.ts';

interface BorrowDrawerProps {
  open: boolean;
  cart: BorrowCartItem[];
  books: Book[];
  profile: BorrowerProfile;
  submitting: boolean;
  errorMsg: string | null;
  receiptLoans: LoanRecord[] | null;
  onClose: () => void;
  onUpdateCartItem: (
    bookId: string,
    updates: Partial<Pick<BorrowCartItem, 'durationDays' | 'format'>>,
  ) => void;
  onRemoveFromCart: (bookId: string) => void;
  onUpdateProfile: (profile: BorrowerProfile) => void;
  onSubmitBorrow: () => void;
  onClearReceipt: () => void;
  onOpenReader: (loan: LoanRecord) => void;
}

function formatDateId(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BorrowDrawer({
  open,
  cart,
  books,
  profile,
  submitting,
  errorMsg,
  receiptLoans,
  onClose,
  onUpdateCartItem,
  onRemoveFromCart,
  onUpdateProfile,
  onSubmitBorrow,
  onClearReceipt,
  onOpenReader,
}: BorrowDrawerProps) {
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setLocalError(null);
  }, [open, cart.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || profile.name.trim().length < 2) {
      setLocalError('Silakan masukkan nama lengkap peminjam.');
      return;
    }
    if (!profile.email.trim() || !profile.email.includes('@')) {
      setLocalError('Silakan masukkan alamat email anggota yang valid.');
      return;
    }
    setLocalError(null);
    onSubmitBorrow();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="borrow-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-[#FAF9F5] border-l border-[#E4E1D6] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E4E1D6] flex items-center justify-between gap-4 bg-white">
          <div>
            <h2
              id="borrow-drawer-title"
              className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#18181B]"
            >
              {receiptLoans ? 'Bukti Peminjaman Daring' : 'Rak Pinjam'}
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              {receiptLoans
                ? 'Transaksi sirkulasi berhasil dicatat'
                : `${cart.length} dari maksimal 5 buku per transaksi`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rak pinjam"
            className="p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {receiptLoans ? (
            <div className="space-y-5">
              <div className="p-4 bg-[#EBF3EE] border border-[#1B4332]/20 rounded-md flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#1B4332]">
                    Peminjaman Berhasil Dikonfirmasi
                  </p>
                  <p className="text-xs text-[#1B4332]/85 mt-1 leading-relaxed">
                    Buku digital dapat langsung dibaca melalui tombol di bawah atau di bagian Peminjaman Saya. Untuk pengambilan fisik, tunjukkan kode sirkulasi di meja pustakawan.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {receiptLoans.map((loan) => (
                  <div
                    key={loan.id}
                    className="p-4 bg-white border border-[#E4E1D6] rounded-md space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#1B4332]">
                          {loan.loanCode}
                        </p>
                        <h3 className="mt-1 font-semibold text-sm text-[#18181B]">
                          {loan.bookTitle}
                        </h3>
                        <p className="text-xs text-[#52525B]">{loan.bookAuthor}</p>
                      </div>
                      <span className="text-xs font-medium text-[#52525B] whitespace-nowrap">
                        {loan.format === 'digital' ? 'E-Book' : 'Fisik'}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#E4E1D6] flex items-center justify-between text-xs text-[#52525B]">
                      <span>Jatuh tempo: {formatDateId(loan.dueDate)}</span>
                      {loan.format === 'digital' && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenReader(loan);
                            onClose();
                          }}
                          className="font-semibold text-[#1B4332] hover:underline cursor-pointer"
                        >
                          Baca Sekarang →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-[family-name:var(--font-display)] text-lg font-medium text-[#18181B]">
                Rak pinjam Anda masih kosong
              </p>
              <p className="text-sm text-[#52525B] max-w-xs mx-auto leading-relaxed">
                Telusuri katalog buku di halaman utama dan klik tombol Pinjam pada buku yang ingin Anda baca.
              </p>
            </div>
          ) : (
            <form id="borrow-form" onSubmit={handleConfirm} className="space-y-6">
              {/* Book Items */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Daftar Buku Pilihan
                </h3>
                {cart.map((item) => {
                  const book = books.find((b) => b.id === item.bookId);
                  if (!book) return null;
                  return (
                    <div
                      key={item.bookId}
                      className="p-4 bg-white border border-[#E4E1D6] rounded-md space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#52525B]">
                            {book.callNumber}
                          </p>
                          <h4 className="text-sm font-semibold text-[#18181B] truncate">
                            {book.title}
                          </h4>
                          <p className="text-xs text-[#52525B] truncate">{book.author}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(item.bookId)}
                          aria-label={`Hapus ${book.title} dari rak pinjam`}
                          className="p-1.5 text-[#52525B] hover:text-[#9A3412] hover:bg-[#F2F0E8] rounded-sm transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E4E1D6]">
                        <label className="block text-xs text-[#52525B]">
                          <span className="block mb-1">Format Akses</span>
                          <select
                            value={item.format}
                            onChange={(e) =>
                              onUpdateCartItem(item.bookId, {
                                format: e.target.value as LoanFormat,
                              })
                            }
                            className="w-full bg-[#FAF9F5] border border-[#E4E1D6] rounded-sm px-2.5 py-1.5 text-xs font-medium text-[#18181B]"
                          >
                            <option value="digital">Digital (E-Book)</option>
                            <option value="fisik">Ambil Fisik</option>
                          </select>
                        </label>

                        <label className="block text-xs text-[#52525B]">
                          <span className="block mb-1">Durasi Pinjam</span>
                          <select
                            value={item.durationDays}
                            onChange={(e) =>
                              onUpdateCartItem(item.bookId, {
                                durationDays: Number(e.target.value) as 7 | 14 | 21,
                              })
                            }
                            className="w-full bg-[#FAF9F5] border border-[#E4E1D6] rounded-sm px-2.5 py-1.5 text-xs font-medium text-[#18181B] tabular-nums"
                          >
                            <option value={7}>7 Hari</option>
                            <option value={14}>14 Hari</option>
                            <option value={21}>21 Hari</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Borrower Identity Form */}
              <div className="space-y-4 pt-4 border-t border-[#E4E1D6]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Data Anggota Peminjam
                </h3>

                <label className="block text-xs font-medium text-[#18181B]">
                  <span className="block mb-1.5">Nama Lengkap</span>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) =>
                      onUpdateProfile({ ...profile, name: e.target.value })
                    }
                    placeholder="Contoh: Nadia Pramesti"
                    className="w-full bg-white border border-[#E4E1D6] rounded-md px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </label>

                <label className="block text-xs font-medium text-[#18181B]">
                  <span className="block mb-1.5">Email Anggota</span>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) =>
                      onUpdateProfile({ ...profile, email: e.target.value })
                    }
                    placeholder="nama@domain.id"
                    className="w-full bg-white border border-[#E4E1D6] rounded-md px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </label>

                <label className="block text-xs font-medium text-[#18181B]">
                  <span className="block mb-1.5">Nomor Kartu Anggota (Opsional)</span>
                  <input
                    type="text"
                    value={profile.memberId}
                    onChange={(e) =>
                      onUpdateProfile({ ...profile, memberId: e.target.value })
                    }
                    placeholder="PN-2026-0842"
                    className="w-full bg-white border border-[#E4E1D6] rounded-md px-3 py-2 text-sm font-[family-name:var(--font-mono)] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </label>
              </div>

              {(localError || errorMsg) && (
                <div
                  role="alert"
                  className="p-3 bg-[#FEF2F2] border border-[#9A3412]/30 rounded-md text-xs text-[#9A3412] font-medium"
                >
                  {localError || errorMsg}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 border-t border-[#E4E1D6] bg-white">
          {receiptLoans ? (
            <div className="flex items-center gap-3">
              <a
                href="#peminjaman"
                onClick={() => {
                  onClearReceipt();
                  onClose();
                }}
                className="flex-1 text-center px-4 py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors"
              >
                Kelola di Peminjaman Saya
              </a>
              <button
                type="button"
                onClick={() => {
                  onClearReceipt();
                  onClose();
                }}
                className="px-4 py-2.5 text-sm font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0E8] rounded-md transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>
          ) : cart.length > 0 ? (
            <button
              type="submit"
              form="borrow-form"
              disabled={submitting}
              className="w-full px-5 py-2.5 bg-[#1B4332] hover:bg-[#143326] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              {submitting
                ? 'Memproses Peminjaman...'
                : `Konfirmasi Pinjam (${cart.length} Buku)`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full px-5 py-2.5 bg-[#18181B] hover:bg-[#27272A] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Jelajahi Katalog Buku
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

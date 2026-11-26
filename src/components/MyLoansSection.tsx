import { useState } from 'react';
import { BookOpen, CalendarPlus, RotateCcw, XCircle } from 'lucide-react';
import type { LoanRecord, ReservationRecord } from '../types/library.ts';

interface MyLoansSectionProps {
  loans: LoanRecord[];
  reservations: ReservationRecord[];
  busyLoanId: string | null;
  onExtendLoan: (loanId: string) => void;
  onReturnLoan: (loanId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onOpenReader: (loan: LoanRecord) => void;
}

function formatDateId(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDaysRemaining(dueIso: string): number {
  const diff = new Date(dueIso).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function MyLoansSection({
  loans,
  reservations,
  busyLoanId,
  onExtendLoan,
  onReturnLoan,
  onCancelReservation,
  onOpenReader,
}: MyLoansSectionProps) {
  const [tab, setTab] = useState<'aktif' | 'antrean' | 'riwayat'>('aktif');

  const activeLoans = loans.filter((l) => l.status === 'aktif');
  const returnedLoans = loans.filter((l) => l.status === 'dikembalikan');

  return (
    <section
      id="peminjaman"
      className="py-16 sm:py-20 border-t border-[#E4E1D6]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#52525B]">
              Sirkulasi Anggota
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#18181B]">
              Peminjaman & Antrean Saya
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#52525B] max-w-2xl">
              Pantau masa berlaku buku yang sedang dipinjam, perpanjang durasi baca secara daring, atau kembalikan buku lebih awal.
            </p>
          </div>

          {/* Segmented Tab Control */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2F0E8] border border-[#E4E1D6] rounded-md self-start md:self-auto">
            <button
              type="button"
              onClick={() => setTab('aktif')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                tab === 'aktif'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Pinjaman Aktif ({activeLoans.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('antrean')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                tab === 'antrean'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Antrean ({reservations.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('riwayat')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                tab === 'riwayat'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Riwayat ({returnedLoans.length})
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="mt-8">
          {tab === 'aktif' && (
            <>
              {activeLoans.length === 0 ? (
                <div className="bg-white border border-[#E4E1D6] rounded-md p-10 text-center">
                  <p className="font-[family-name:var(--font-display)] text-lg font-medium text-[#18181B]">
                    Belum ada buku yang sedang dipinjam
                  </p>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    Pilih buku dari katalog di atas dan klik Pinjam untuk mulai membaca.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {activeLoans.map((loan) => {
                    const daysLeft = getDaysRemaining(loan.dueDate);
                    const isBusy = busyLoanId === loan.id;

                    return (
                      <div
                        key={loan.id}
                        className="bg-white border border-[#E4E1D6] rounded-md p-5 sm:p-6 flex flex-col justify-between gap-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] font-[family-name:var(--font-mono)]">
                              <span>{loan.loanCode}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {loan.format === 'digital' ? 'Digital (E-Book)' : 'Ambil Fisik'}
                              </span>
                            </div>
                            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#18181B] leading-snug">
                              {loan.bookTitle}
                            </h3>
                            <p className="text-sm text-[#52525B]">
                              {loan.bookAuthor} · Peminjam: {loan.borrowerName}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-xs text-[#52525B]">Sisa Waktu</p>
                            <p
                              className={`text-sm font-semibold font-[family-name:var(--font-mono)] tabular-nums ${
                                daysLeft <= 2 ? 'text-[#9A3412]' : 'text-[#1B4332]'
                              }`}
                            >
                              {daysLeft > 0 ? `${daysLeft} hari` : 'Jatuh tempo'}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#E4E1D6] flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-[#52525B] tabular-nums">
                            <span>Dipinjam {formatDateId(loan.borrowedAt)}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>Kembali s.d. {formatDateId(loan.dueDate)}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {loan.format === 'digital' && (
                              <button
                                type="button"
                                onClick={() => onOpenReader(loan)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1B4332] hover:bg-[#143326] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Baca E-Book</span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={loan.extended || isBusy}
                              onClick={() => onExtendLoan(loan.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F2F0E8] hover:bg-[#E4E1D6] disabled:opacity-50 disabled:cursor-not-allowed text-[#18181B] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{loan.extended ? 'Sudah Diperpanjang' : 'Perpanjang +7 Hari'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => onReturnLoan(loan.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4E1D6] hover:bg-[#F2F0E8] disabled:opacity-50 text-[#18181B] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Kembalikan</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'antrean' && (
            <>
              {reservations.length === 0 ? (
                <div className="bg-white border border-[#E4E1D6] rounded-md p-10 text-center">
                  <p className="font-[family-name:var(--font-display)] text-lg font-medium text-[#18181B]">
                    Tidak ada antrean reservasi saat ini
                  </p>
                  <p className="mt-1.5 text-sm text-[#52525B]">
                    Jika seluruh eksemplar buku sedang dipinjam, Anda dapat mengajukan antrean pada halaman detail buku.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#E4E1D6] rounded-md divide-y divide-[#E4E1D6]">
                  {reservations.map((res) => (
                    <div
                      key={res.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-[family-name:var(--font-mono)] text-xs text-[#52525B]">
                          {res.reservationCode} · Antrean ke-{res.queuePosition}
                        </p>
                        <h3 className="mt-1 font-semibold text-base text-[#18181B]">
                          {res.bookTitle}
                        </h3>
                        <p className="text-xs text-[#52525B]">
                          {res.bookAuthor} · Diajukan {formatDateId(res.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onCancelReservation(res.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9A3412] border border-[#E4E1D6] hover:bg-[#F2F0E8] rounded-md transition-colors self-start sm:self-auto cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Batalkan Antrean</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'riwayat' && (
            <>
              {returnedLoans.length === 0 ? (
                <div className="bg-white border border-[#E4E1D6] rounded-md p-10 text-center">
                  <p className="font-[family-name:var(--font-display)] text-lg font-medium text-[#18181B]">
                    Riwayat pengembalian masih kosong
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#E4E1D6] rounded-md overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E4E1D6] text-xs font-medium text-[#52525B]">
                        <th className="py-3.5 px-5">Kode Pinjam</th>
                        <th className="py-3.5 px-5">Judul Buku</th>
                        <th className="py-3.5 px-5">Format</th>
                        <th className="py-3.5 px-5">Tanggal Pinjam</th>
                        <th className="py-3.5 px-5">Dikembalikan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E1D6]">
                      {returnedLoans.map((loan) => (
                        <tr key={loan.id} className="hover:bg-[#FAF9F5]">
                          <td className="py-3.5 px-5 font-[family-name:var(--font-mono)] text-xs text-[#52525B] whitespace-nowrap">
                            {loan.loanCode}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-medium text-[#18181B]">{loan.bookTitle}</p>
                            <p className="text-xs text-[#52525B]">{loan.bookAuthor}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#52525B] whitespace-nowrap">
                            {loan.format === 'digital' ? 'E-Book' : 'Fisik'}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#52525B] tabular-nums whitespace-nowrap">
                            {formatDateId(loan.borrowedAt)}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#1B4332] font-medium tabular-nums whitespace-nowrap">
                            {loan.returnedAt ? formatDateId(loan.returnedAt) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, LogOut, RotateCcw, X } from 'lucide-react';
import { Book, LoanRecord, Member } from '../types/library';
import { formatDateId, getDaysRemaining, MAX_BORROW_LIMIT } from '../utils/libraryHelpers';

interface MemberCardModalProps {
  isOpen: boolean;
  member: Member | null;
  activeLoans: LoanRecord[];
  books: Book[];
  onClose: () => void;
  onLogout: () => void;
  onReturnBook: (loanId: string) => void;
  onReadBook: (book: Book) => void;
}

export const MemberCardModal: React.FC<MemberCardModalProps> = ({
  isOpen,
  member,
  activeLoans,
  books,
  onClose,
  onLogout,
  onReturnBook,
  onReadBook,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(member.memberNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-card-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2420]/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E5DDD0] px-6 py-4">
          <h2 id="member-card-heading" className="font-serif text-lg font-semibold text-[#142621]">
            Kartu Anggota Digital
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu anggota"
            className="rounded-lg p-1.5 text-[#52665E] hover:bg-[#EFE9DE] hover:text-[#142621] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Physical-style Digital Library Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0E3B34] via-[#124A40] to-[#1E3A5F] p-6 text-white shadow-lg">
            {/* Subtle Gold Architectural Line Motif */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 240"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
              preserveAspectRatio="none"
            >
              <circle cx="340" cy="40" r="95" fill="none" stroke="#FCD34D" strokeWidth="1.5" />
              <circle cx="340" cy="40" r="65" fill="none" stroke="#FCD34D" strokeWidth="1" />
              <path d="M0 195 Q 160 145, 400 205" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
            </svg>

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FCD34D]">
                  Kartu Anggota Resmi
                </p>
                <p className="mt-0.5 font-serif text-xl font-semibold">Lentera Pustaka</p>
              </div>
              <span className="font-mono text-xs uppercase tracking-wider text-[#D1E7E2]">
                {member.category}
              </span>
            </div>

            <div className="relative z-10 mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#A7D3C9]">Nama Anggota</p>
                <p className="mt-0.5 font-serif text-2xl font-semibold tracking-tight">
                  {member.name}
                </p>
                <p className="mt-0.5 text-xs text-[#D1E7E2]">{member.email}</p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[11px] uppercase tracking-wider text-[#A7D3C9]">Nomor Anggota</p>
                <div className="mt-0.5 flex items-center gap-2 sm:justify-end">
                  <span className="font-mono text-lg font-semibold tracking-wider text-[#FCD34D] tabular-nums">
                    {member.memberNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    aria-label="Salin nomor anggota"
                    className="rounded-md bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#6EE7B7]" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Barcode & Quota Strip */}
            <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-5 tabular-nums">
                <div>
                  <span className="block text-[10px] uppercase text-[#A7D3C9]">Batas Pinjam</span>
                  <span className="font-semibold text-white">
                    {activeLoans.length} / {MAX_BORROW_LIMIT} Buku Aktif
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#A7D3C9]">Berlaku Hingga</span>
                  <span className="font-semibold text-white">{formatDateId(member.validUntil)}</span>
                </div>
              </div>

              {/* Clean Barcode Visual */}
              <div aria-hidden="true" className="flex items-center gap-[2px] rounded bg-white/95 px-2.5 py-1.5">
                {[3, 1, 2, 1, 3, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 1].map((w, i) => (
                  <span
                    key={i}
                    style={{ width: `${w}px` }}
                    className="h-5 bg-[#0E3B34]"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Active Borrowed Books inside Card Modal */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-[#142621]">
                Pinjaman Aktif ({activeLoans.length}/{MAX_BORROW_LIMIT})
              </h3>
              <span className="text-xs text-[#52665E]">Masa pinjam 7 hari</span>
            </div>

            {activeLoans.length === 0 ? (
              <p className="mt-3 rounded-xl border border-[#E5DDD0] bg-white px-4 py-4 text-sm text-[#52665E]">
                Belum ada buku yang sedang dipinjam. Pilih buku di katalog dan klik{' '}
                <strong className="text-[#142621]">Pinjam Buku</strong>.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {activeLoans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  if (!book) return null;
                  const daysLeft = getDaysRemaining(loan.dueDate);
                  return (
                    <div
                      key={loan.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E5DDD0] bg-white p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-sm font-semibold text-[#142621] truncate">
                          {book.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#52665E] tabular-nums">
                          DDC {book.ddcCallNumber} · Jatuh tempo {formatDateId(loan.dueDate)} (
                          {daysLeft >= 0 ? `sisa ${daysLeft} hari` : `terlambat ${Math.abs(daysLeft)} hari`})
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onReadBook(book);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0D5D57] cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Baca
                        </button>
                        <button
                          type="button"
                          onClick={() => onReturnBook(loan.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D8CFC0] px-3 py-1.5 text-xs font-semibold text-[#3E524B] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Kembalikan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#E5DDD0] pt-4">
            <span className="text-xs text-[#6B7D75]">
              Terdaftar sejak {formatDateId(member.joinedAt)}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Keluar Akun
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

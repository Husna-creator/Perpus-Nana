import React from 'react';
import { BookOpen, Clock, CreditCard, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Book, LoanRecord, Member, ReadingNote, ReadingProgress } from '../types/library';
import { formatDateId, getDaysRemaining, MAX_BORROW_LIMIT } from '../utils/libraryHelpers';
import { BookCover } from './BookCover';

interface PersonalShelfSectionProps {
  currentMember: Member | null;
  memberActiveLoans: LoanRecord[];
  memberReturnedLoans: LoanRecord[];
  savedBooks: Book[];
  allBooks: Book[];
  readingProgress: Record<string, ReadingProgress>;
  notes: ReadingNote[];
  monthlyGoal: number;
  onChangeGoal: (goal: number) => void;
  onReadBook: (book: Book, chapterIndex?: number) => void;
  onReturnBook: (loanId: string) => void;
  onRemoveSaved: (book: Book) => void;
  onBrowseCatalog: () => void;
  onOpenAuth: () => void;
}

export const PersonalShelfSection: React.FC<PersonalShelfSectionProps> = ({
  currentMember,
  memberActiveLoans,
  memberReturnedLoans,
  savedBooks,
  allBooks,
  readingProgress,
  notes,
  monthlyGoal,
  onChangeGoal,
  onReadBook,
  onReturnBook,
  onRemoveSaved,
  onBrowseCatalog,
  onOpenAuth,
}) => {
  const startedBooks = allBooks.filter(
    (b) => (readingProgress[b.id]?.completedChapters.length ?? 0) > 0
  );
  const completedBooksCount = allBooks.filter(
    (b) => (readingProgress[b.id]?.completedChapters.length ?? 0) >= b.chapters.length
  ).length;
  const totalChaptersRead = Object.values(readingProgress).reduce(
    (sum, item) => sum + item.completedChapters.length,
    0
  );

  const goalPercent = Math.min(100, Math.round((completedBooksCount / monthlyGoal) * 100));

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 space-y-10">
      {/* Sirkulasi Peminjaman Aktif */}
      <div id="sirkulasi" className="rounded-2xl border border-[#E5DDD0] bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#EFE9DE]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D97706]">
              Sirkulasi Anggota
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#142621]">
              Pinjaman Aktif Saya
            </h2>
          </div>
          {currentMember && (
            <span className="text-xs font-semibold text-[#0F766E] tabular-nums">
              Kuota terpakai: {memberActiveLoans.length} / {MAX_BORROW_LIMIT} buku (Batas 7 hari)
            </span>
          )}
        </div>

        {!currentMember ? (
          <div className="py-10 text-center">
            <p className="font-serif text-lg font-medium text-[#142621]">
              Masuk untuk melihat pinjaman &amp; riwayat sirkulasi
            </p>
            <p className="mt-1.5 text-sm text-[#52665E] max-w-md mx-auto">
              Daftar atau masuk sebagai anggota perpustakaan untuk mendapatkan Kartu Anggota Digital dan meminjam hingga {MAX_BORROW_LIMIT} buku.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D5D57] transition-colors cursor-pointer"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Masuk / Daftar Anggota
            </button>
          </div>
        ) : memberActiveLoans.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-serif text-lg font-medium text-[#142621]">
              Belum ada pinjaman aktif
            </p>
            <p className="mt-1.5 text-sm text-[#52665E]">
              Pilih buku di katalog lalu klik <strong className="text-[#142621]">Pinjam Buku</strong> untuk mulai membaca selama 7 hari.
            </p>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="mt-4 inline-flex items-center rounded-lg bg-[#D97706] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B45309] transition-colors cursor-pointer"
            >
              Pilih Buku di Katalog
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {memberActiveLoans.map((loan) => {
              const book = allBooks.find((b) => b.id === loan.bookId);
              if (!book) return null;
              const daysLeft = getDaysRemaining(loan.dueDate);
              const progress = readingProgress[book.id];

              return (
                <div
                  key={loan.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-4"
                >
                  <div className="flex gap-4">
                    <div className="w-20 shrink-0">
                      <BookCover book={book} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[11px] font-medium text-[#1E3A5F]">
                        DDC {book.ddcCallNumber}
                      </p>
                      <h3 className="mt-0.5 font-serif text-base font-semibold text-[#142621] line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#52665E] truncate">{book.author}</p>
                      <div className="mt-2.5 space-y-0.5 text-[11px] text-[#3E524B] tabular-nums">
                        <p>Dipinjam: {formatDateId(loan.borrowedAt)}</p>
                        <p className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          Kembali s.d. {formatDateId(loan.dueDate)} (
                          {daysLeft >= 0 ? `sisa ${daysLeft} hari` : `terlambat ${Math.abs(daysLeft)} hr`})
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E5DDD0] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onReadBook(book, progress?.chapterIndex ?? 0)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0D5D57] transition-colors cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Baca E-Book
                    </button>
                    <button
                      type="button"
                      onClick={() => onReturnBook(loan.id)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D97706] bg-white px-3 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FFFBEB] transition-colors cursor-pointer"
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

        {/* Recent Returned History */}
        {currentMember && memberReturnedLoans.length > 0 && (
          <div className="mt-7 border-t border-[#EFE9DE] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52665E]">
              Riwayat Pengembalian Terbaru ({memberReturnedLoans.length})
            </h3>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#3E524B] tabular-nums">
              {memberReturnedLoans.slice(0, 4).map((loan) => {
                const book = allBooks.find((b) => b.id === loan.bookId);
                if (!book) return null;
                return (
                  <span key={loan.id}>
                    <strong className="font-medium text-[#142621]">{book.title}</strong> · Dikembalikan{' '}
                    {loan.returnedAt ? formatDateId(loan.returnedAt) : '-'}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Rak Simpanan */}
      <div id="rak-saya" className="rounded-2xl border border-[#E5DDD0] bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#EFE9DE]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
              Daftar Keinginan Baca
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#142621]">
              Rak Buku Tersimpan
            </h2>
          </div>
          <span className="text-xs font-medium text-[#52665E] tabular-nums">
            {savedBooks.length} buku disimpan
          </span>
        </div>

        {savedBooks.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#52665E]">
              Klik ikon penanda pada kartu buku di katalog untuk menyimpan daftar bacaan Anda.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedBooks.map((book) => {
              const progress = readingProgress[book.id];
              return (
                <div
                  key={book.id}
                  className="flex gap-4 rounded-xl border border-[#EFE9DE] bg-[#FAF7F2] p-3.5"
                >
                  <div className="w-16 shrink-0">
                    <BookCover book={book} />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <p className="font-mono text-[11px] font-medium text-[#1E3A5F] truncate">
                        DDC {book.ddcCallNumber}
                      </p>
                      <h3 className="mt-0.5 font-serif text-base font-semibold text-[#142621] line-clamp-2 leading-snug">
                        {book.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#52665E] truncate">{book.author}</p>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onReadBook(book, progress?.chapterIndex ?? 0)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0D5D57] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Lihat / Baca
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(book)}
                        aria-label={`Keluarkan ${book.title} dari Rak Saya`}
                        className="rounded-lg border border-[#D8CFC0] bg-white p-1.5 text-[#52665E] hover:border-red-300 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Statistik & Target Membaca */}
      <div
        id="statistik"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-[#1E3A5F] p-6 sm:p-8 text-white shadow-md"
      >
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FCD34D]">
              Jejak Literasi
            </p>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-white">
              Statistik &amp; Target Membaca
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
              Progres membaca dan catatan pribadi Anda tersimpan otomatis di peramban ini agar Anda bisa melanjutkan kapan saja.
            </p>
          </div>

          <div className="mt-6 rounded-xl bg-white/10 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#CBD5E1]">Target Buku Bulan Ini</p>
                <p className="mt-0.5 font-serif text-xl font-semibold tabular-nums">
                  {completedBooksCount} / {monthlyGoal} buku selesai
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeGoal(Math.max(1, monthlyGoal - 1))}
                  aria-label="Kurangi target bulanan"
                  className="rounded-lg bg-white/15 p-2 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGoal(Math.min(20, monthlyGoal + 1))}
                  aria-label="Tambah target bulanan"
                  className="rounded-lg bg-white/15 p-2 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
          <div className="rounded-xl bg-white/10 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">Buku Pernah Dibuka</span>
            <p className="mt-4 font-serif text-4xl font-semibold text-[#FCD34D] tabular-nums">
              {startedBooks.length}
            </p>
            <p className="mt-2 text-xs text-[#E2E8F0]">Judul aktif dibaca</p>
          </div>

          <div className="rounded-xl bg-white/10 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">Total Bab Dibaca</span>
            <p className="mt-4 font-serif text-4xl font-semibold text-[#6EE7B7] tabular-nums">
              {totalChaptersRead}
            </p>
            <p className="mt-2 text-xs text-[#E2E8F0]">Bab selesai dijelajahi</p>
          </div>

          <div className="rounded-xl bg-white/10 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">Catatan Tersimpan</span>
            <p className="mt-4 font-serif text-4xl font-semibold text-[#FDBA74] tabular-nums">
              {notes.length}
            </p>
            <p className="mt-2 text-xs text-[#E2E8F0]">Kutipan &amp; refleksi pribadi</p>
          </div>
        </div>
      </div>
    </section>
  );
};

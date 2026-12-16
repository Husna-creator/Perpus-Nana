import React, { useRef, useState } from 'react';
import {
  BookPlus,
  FileText,
  FileUp,
  Pencil,
  RefreshCw,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { Book, BookCategory, LoanRecord, Member } from '../types/library';
import {
  buildAccessionNumber,
  formatBytes,
  formatDateId,
  getDaysRemaining,
  MAX_BORROW_LIMIT,
} from '../utils/libraryHelpers';

interface AdminDashboardProps {
  books: Book[];
  loans: LoanRecord[];
  members: Member[];
  onResetCatalog: () => void;
  onAddBook: (
    bookData: Omit<
      Book,
      | 'id'
      | 'accessionNumber'
      | 'rating'
      | 'reviewCount'
      | 'coverTheme'
      | 'chapters'
      | 'pdfFileId'
      | 'pdfFileName'
      | 'pdfSizeBytes'
    >,
    pdfFile?: File
  ) => void;
  onUpdateBook: (bookId: string, updates: Partial<Book>) => void;
  onDeleteBook: (bookId: string) => void;
  onUploadPdfForBook: (bookId: string, file: File) => void;
  onReturnLoan: (loanId: string) => void;
  onPreviewBook: (book: Book) => void;
}

const BOOK_CATEGORIES: Exclude<BookCategory, 'Semua'>[] = [
  'Sastra & Fiksi',
  'Sains & Alam',
  'Sejarah & Budaya',
  'Desain & Arsitektur',
  'Filosofi & Hidup',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  books,
  loans,
  members,
  onResetCatalog,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onUploadPdfForBook,
  onReturnLoan,
  onPreviewBook,
}) => {
  const [activeTab, setActiveTab] = useState<'katalog' | 'peminjaman' | 'anggota'>('katalog');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [loanFilter, setLoanFilter] = useState<'aktif' | 'semua'>('aktif');

  // Add Book Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Exclude<BookCategory, 'Semua'>>('Sains & Alam');
  const [ddcCallNumber, setDdcCallNumber] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState(2026);
  const [pages, setPages] = useState(200);
  const [totalCopies, setTotalCopies] = useState(3);
  const [synopsis, setSynopsis] = useState('');
  const [selectedPdf, setSelectedPdf] = useState<File | undefined>(undefined);

  // Edit Book Form State
  const [editDdc, setEditDdc] = useState('');
  const [editIsbn, setEditIsbn] = useState('');
  const [editPublisher, setEditPublisher] = useState('');
  const [editYear, setEditYear] = useState(2025);
  const [editCopies, setEditCopies] = useState(3);

  const rowFileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingUploadBookId, setPendingUploadBookId] = useState<string | null>(null);

  const activeLoans = loans.filter((l) => l.status === 'aktif');
  const totalCopiesAll = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const filteredLoans = loanFilter === 'aktif' ? activeLoans : loans;

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !ddcCallNumber.trim() || !isbn.trim()) return;

    onAddBook(
      {
        title: title.trim(),
        subtitle: subtitle.trim() || 'Koleksi E-Book Digital Lentera Pustaka',
        author: author.trim(),
        category,
        ddcCallNumber: ddcCallNumber.trim(),
        isbn: isbn.trim(),
        publisher: publisher.trim() || 'Lentera Pustaka Press',
        year: Number(year) || 2026,
        pages: Number(pages) || 180,
        totalCopies: Math.max(1, Number(totalCopies) || 1),
        language: 'Indonesia',
        synopsis:
          synopsis.trim() ||
          `Buku berjudul ${title.trim()} karya ${author.trim()} yang diterbitkan oleh ${publisher.trim() || 'Lentera Pustaka Press'}.`,
      },
      selectedPdf
    );

    setTitle('');
    setSubtitle('');
    setAuthor('');
    setDdcCallNumber('');
    setIsbn('');
    setPublisher('');
    setYear(2026);
    setPages(200);
    setTotalCopies(3);
    setSynopsis('');
    setSelectedPdf(undefined);
    setShowAddForm(false);
  };

  const startEdit = (book: Book) => {
    setEditingBookId(book.id);
    setEditDdc(book.ddcCallNumber);
    setEditIsbn(book.isbn);
    setEditPublisher(book.publisher);
    setEditYear(book.year);
    setEditCopies(book.totalCopies);
  };

  const saveEdit = (book: Book) => {
    const activeForBook = activeLoans.filter((l) => l.bookId === book.id).length;
    onUpdateBook(book.id, {
      ddcCallNumber: editDdc.trim() || book.ddcCallNumber,
      isbn: editIsbn.trim() || book.isbn,
      publisher: editPublisher.trim() || book.publisher,
      year: Number(editYear) || book.year,
      totalCopies: Math.max(activeForBook, Number(editCopies) || 1),
    });
    setEditingBookId(null);
  };

  const handleRowFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf' && pendingUploadBookId) {
      onUploadPdfForBook(pendingUploadBookId, file);
    }
    setPendingUploadBookId(null);
    e.target.value = '';
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 space-y-7">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#1E3A5F] p-6 sm:p-8 text-white shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FCD34D]">
              Panel Manajemen Pustakawan
            </p>
            <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold">
              Administrasi Katalog &amp; Sirkulasi
            </h1>
            <p className="mt-2 text-sm text-[#CBD5E1] max-w-2xl">
              Kelola data bibliografi DDC &amp; ISBN, perbarui stok eksemplar, unggah file PDF e-book, dan pantau peminjaman aktif anggota secara langsung.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetCatalog}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Pulihkan Katalog Awal
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('katalog');
                setShowAddForm((v) => !v);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#142621] hover:bg-[#FBBF24] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookPlus className="h-4 w-4" aria-hidden="true" />
              {showAddForm ? 'Tutup Form Buku' : 'Tambah Buku Baru'}
            </button>
          </div>
        </div>

        {/* 4 Operational KPI Cards */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white/10 px-4 py-3.5">
            <span className="text-xs text-[#CBD5E1]">Judul Katalog</span>
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums">{books.length}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3.5">
            <span className="text-xs text-[#CBD5E1]">Total Eksemplar</span>
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums">{totalCopiesAll}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3.5">
            <span className="text-xs text-[#CBD5E1]">Peminjaman Aktif</span>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#FCD34D] tabular-nums">
              {activeLoans.length}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3.5">
            <span className="text-xs text-[#CBD5E1]">Anggota Terdaftar</span>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#6EE7B7] tabular-nums">
              {members.length}
            </p>
          </div>
        </div>
      </div>

      {/* Add Book Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateBook}
          className="rounded-2xl border border-[#D8CFC0] bg-white p-6 sm:p-7 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#EFE9DE] pb-4">
            <h2 className="font-serif text-xl font-semibold text-[#142621]">
              Tambah Koleksi Buku Baru ({buildAccessionNumber(books.length)})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-semibold text-[#52665E] hover:text-[#142621] cursor-pointer"
            >
              Batal
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#142621]">Judul Buku *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Sejarah Maritim Sulawesi"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142621]">Subjudul</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Deskripsi singkat edisi"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142621]">Penulis *</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nama lengkap penulis"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#142621]">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<BookCategory, 'Semua'>)}
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              >
                {BOOK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142621]">
                Nomor Panggil DDC *
              </label>
              <input
                type="text"
                required
                value={ddcCallNumber}
                onChange={(e) => setDdcCallNumber(e.target.value)}
                placeholder="Contoh: 959.84 PRA s"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 font-mono text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142621]">ISBN *</label>
              <input
                type="text"
                required
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-602-xxx-xxx-x"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 font-mono text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#142621]">Penerbit</label>
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Nama penerbit"
                className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#142621]">Tahun</label>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-2.5 py-2 text-sm tabular-nums focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#142621]">Halaman</label>
                <input
                  type="number"
                  min={1}
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-2.5 py-2 text-sm tabular-nums focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#142621]">Stok</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={totalCopies}
                  onChange={(e) => setTotalCopies(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-2.5 py-2 text-sm tabular-nums focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142621]">
                Upload File PDF E-Book (Opsional)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setSelectedPdf(e.target.files?.[0])}
                className="mt-1 block w-full text-xs text-[#3E524B] file:mr-3 file:rounded-lg file:border-0 file:bg-[#E6F4F1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0F766E] hover:file:bg-[#D1EBE5] cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#142621]">Sinopsis Ringkas</label>
            <textarea
              rows={2}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="Ringkasan isi buku untuk tampilan katalog..."
              className="mt-1 w-full rounded-lg border border-[#D8CFC0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-[#D8CFC0] px-4 py-2 text-sm font-medium text-[#3E524B] hover:bg-[#FAF7F2] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0D5D57] cursor-pointer"
            >
              Simpan ke Katalog
            </button>
          </div>
        </form>
      )}

      {/* Admin Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5DDD0] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('katalog')}
          className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'katalog'
              ? 'bg-[#0E3B34] text-white'
              : 'bg-[#EFE9DE] text-[#3E524B] hover:text-[#142621]'
          }`}
        >
          Kelola Katalog ({books.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('peminjaman')}
          className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'peminjaman'
              ? 'bg-[#0E3B34] text-white'
              : 'bg-[#EFE9DE] text-[#3E524B] hover:text-[#142621]'
          }`}
        >
          Daftar Peminjaman Aktif ({activeLoans.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('anggota')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'anggota'
              ? 'bg-[#0E3B34] text-white'
              : 'bg-[#EFE9DE] text-[#3E524B] hover:text-[#142621]'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Daftar Anggota ({members.length})
        </button>
      </div>

      {/* Hidden File Input for Per-Row PDF Upload */}
      <input
        ref={rowFileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleRowFileSelected}
        className="hidden"
      />

      {/* Tab 1: Catalog Management Table */}
      {activeTab === 'katalog' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E5DDD0] bg-[#FAF7F2] text-xs font-semibold text-[#52665E]">
              <tr>
                <th className="px-4 py-3.5">Judul &amp; Penulis</th>
                <th className="px-4 py-3.5">No. DDC</th>
                <th className="px-4 py-3.5">ISBN &amp; Penerbit</th>
                <th className="px-4 py-3.5">Stok</th>
                <th className="px-4 py-3.5">Berkas PDF</th>
                <th className="px-4 py-3.5 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DE]">
              {books.map((book) => {
                const borrowedCount = activeLoans.filter((l) => l.bookId === book.id).length;
                const available =
                  book.availableCopies ?? Math.max(0, book.totalCopies - borrowedCount);
                const isEditing = editingBookId === book.id;

                return (
                  <tr key={book.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3.5 max-w-[240px]">
                      <button
                        type="button"
                        onClick={() => onPreviewBook(book)}
                        className="font-serif font-semibold text-[#142621] hover:text-[#0F766E] text-left cursor-pointer"
                      >
                        {book.title}
                      </button>
                      <p className="text-xs text-[#52665E]">{book.author}</p>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs text-[#1E3A5F]">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editDdc}
                          onChange={(e) => setEditDdc(e.target.value)}
                          className="w-28 rounded border border-[#D8CFC0] px-2 py-1 text-xs"
                        />
                      ) : (
                        book.ddcCallNumber
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs">
                      {isEditing ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={editIsbn}
                            onChange={(e) => setEditIsbn(e.target.value)}
                            className="w-36 rounded border border-[#D8CFC0] px-2 py-1 font-mono text-xs"
                          />
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={editPublisher}
                              onChange={(e) => setEditPublisher(e.target.value)}
                              className="w-24 rounded border border-[#D8CFC0] px-2 py-1 text-xs"
                            />
                            <input
                              type="number"
                              value={editYear}
                              onChange={(e) => setEditYear(Number(e.target.value))}
                              className="w-16 rounded border border-[#D8CFC0] px-2 py-1 text-xs tabular-nums"
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="font-mono text-[#142621] tabular-nums">{book.isbn}</p>
                          <p className="text-[#52665E]">
                            {book.publisher} ({book.year})
                          </p>
                        </>
                      )}
                    </td>

                    <td className="px-4 py-3.5 tabular-nums text-xs">
                      {isEditing ? (
                        <input
                          type="number"
                          min={Math.max(1, borrowedCount)}
                          value={editCopies}
                          onChange={(e) => setEditCopies(Number(e.target.value))}
                          className="w-16 rounded border border-[#D8CFC0] px-2 py-1 text-xs"
                        />
                      ) : (
                        <span className="font-semibold text-[#0F766E]">
                          {available}/{book.totalCopies} eks.
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs">
                      {book.pdfFileName ? (
                        <div className="flex items-center gap-1.5 text-[#0F766E]">
                          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="max-w-[120px] truncate">{book.pdfFileName}</span>
                          <span className="text-[#6B7D75] tabular-nums">
                            ({formatBytes(book.pdfSizeBytes)})
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#6B7D75]">Belum ada PDF</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => saveEdit(book)}
                              className="rounded-md bg-[#0F766E] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingBookId(null)}
                              className="rounded-md border border-[#D8CFC0] px-2.5 py-1 text-xs font-medium text-[#52665E] cursor-pointer"
                            >
                              Batal
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingUploadBookId(book.id);
                                rowFileInputRef.current?.click();
                              }}
                              title="Unggah / Ganti File PDF"
                              className="inline-flex items-center gap-1 rounded-md border border-[#1E3A5F]/25 px-2.5 py-1 text-xs font-medium text-[#1E3A5F] hover:bg-[#E8F0F8] cursor-pointer"
                            >
                              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                              PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(book)}
                              aria-label={`Edit ${book.title}`}
                              className="rounded-md border border-[#D8CFC0] p-1.5 text-[#3E524B] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteBook(book.id)}
                              disabled={borrowedCount > 0}
                              title={
                                borrowedCount > 0
                                  ? 'Tidak dapat dihapus saat masih dipinjam'
                                  : 'Hapus buku dari katalog'
                              }
                              aria-label={`Hapus ${book.title}`}
                              className="rounded-md border border-[#D8CFC0] p-1.5 text-[#52665E] hover:border-red-300 hover:text-red-600 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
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

      {/* Tab 2: Active Circulation Loans */}
      {activeTab === 'peminjaman' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52665E]">
              Menampilkan {filteredLoans.length} transaksi peminjaman
            </p>
            <div className="inline-flex rounded-lg border border-[#D8CFC0] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLoanFilter('aktif')}
                className={`rounded-md px-3 py-1 font-semibold cursor-pointer ${
                  loanFilter === 'aktif' ? 'bg-[#0F766E] text-white' : 'text-[#52665E]'
                }`}
              >
                Aktif ({activeLoans.length})
              </button>
              <button
                type="button"
                onClick={() => setLoanFilter('semua')}
                className={`rounded-md px-3 py-1 font-semibold cursor-pointer ${
                  loanFilter === 'semua' ? 'bg-[#0F766E] text-white' : 'text-[#52665E]'
                }`}
              >
                Semua ({loans.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#E5DDD0] bg-[#FAF7F2] text-xs font-semibold text-[#52665E]">
                <tr>
                  <th className="px-4 py-3.5">Peminjam</th>
                  <th className="px-4 py-3.5">Judul Buku &amp; DDC</th>
                  <th className="px-4 py-3.5">Tgl Pinjam</th>
                  <th className="px-4 py-3.5">Batas Kembali</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DE]">
                {filteredLoans.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#52665E]">
                      Belum ada transaksi peminjaman pada filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredLoans.map((loan) => {
                    const book = books.find((b) => b.id === loan.bookId);
                    const daysLeft = getDaysRemaining(loan.dueDate);
                    const isOverdue = loan.status === 'aktif' && daysLeft < 0;

                    return (
                      <tr key={loan.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-[#142621]">{loan.memberName}</p>
                          <p className="font-mono text-xs text-[#52665E] tabular-nums">
                            {loan.memberNumber}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-serif font-semibold text-[#142621]">
                            {book?.title ?? 'Buku dihapus'}
                          </p>
                          <p className="font-mono text-xs text-[#1E3A5F]">
                            {book ? `DDC ${book.ddcCallNumber}` : '-'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums text-[#3E524B]">
                          {formatDateId(loan.borrowedAt)}
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums text-[#3E524B]">
                          {formatDateId(loan.dueDate)}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">
                          {loan.status === 'dikembalikan' ? (
                            <span className="text-[#52665E]">
                              Dikembalikan ({loan.returnedAt ? formatDateId(loan.returnedAt) : '-'})
                            </span>
                          ) : isOverdue ? (
                            <span className="text-red-700">
                              Terlambat {Math.abs(daysLeft)} hari
                            </span>
                          ) : (
                            <span className="text-[#0F766E]">Aktif · Sisa {daysLeft} hari</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {loan.status === 'aktif' ? (
                            <button
                              type="button"
                              onClick={() => onReturnLoan(loan.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#D97706] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7] cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Proses Kembali
                            </button>
                          ) : (
                            <span className="text-xs text-[#6B7D75]">Selesai</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Registered Members */}
      {activeTab === 'anggota' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E5DDD0] bg-[#FAF7F2] text-xs font-semibold text-[#52665E]">
              <tr>
                <th className="px-4 py-3.5">Nomor Anggota</th>
                <th className="px-4 py-3.5">Nama &amp; Kategori</th>
                <th className="px-4 py-3.5">Pinjaman Aktif</th>
                <th className="px-4 py-3.5">Terdaftar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DE]">
              {members.map((member) => {
                const count = activeLoans.filter((l) => l.memberId === member.id).length;
                return (
                  <tr key={member.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                      {member.memberNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#142621]">{member.name}</p>
                      <p className="text-xs text-[#52665E]">{member.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-[#1E3A5F]">
                      {count} / {MAX_BORROW_LIMIT} buku
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-[#52665E]">
                      {formatDateId(member.joinedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

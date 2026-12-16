export type BookCategory =
  | 'Semua'
  | 'Sastra & Fiksi'
  | 'Sains & Alam'
  | 'Sejarah & Budaya'
  | 'Desain & Arsitektur'
  | 'Filosofi & Hidup';

export type MemberCategory = 'Umum' | 'Pelajar' | 'Mahasiswa' | 'Peneliti';

export type AppMode = 'anggota' | 'pustakawan';

export type ReaderTheme = 'warm' | 'light' | 'dark';

export type ReaderFontSize = 'sm' | 'md' | 'lg';

export interface Chapter {
  id: string;
  number: string;
  title: string;
  readMinutes: number;
  paragraphs: string[];
  pullQuote?: string;
}

export interface CoverTheme {
  bg: string;
  accent: string;
  text: string;
  motif: 'arch' | 'waves' | 'grid' | 'botanical' | 'orbit';
}

export interface Book {
  id: string;
  accessionNumber: string;
  ddcCallNumber: string;
  title: string;
  subtitle: string;
  author: string;
  category: Exclude<BookCategory, 'Semua'>;
  year: number;
  pages: number;
  totalCopies: number;
  availableCopies?: number;
  rating: number;
  reviewCount: number;
  language: string;
  publisher: string;
  isbn: string;
  synopsis: string;
  coverImage?: string;
  coverTheme: CoverTheme;
  featuredCollection?: 'pilihan-pekan-ini' | 'arsip-nusantara' | 'wawasan-baru';
  pdfFileId?: string;
  pdfFileName?: string;
  pdfSizeBytes?: number;
  chapters: Chapter[];
}

export interface Member {
  id: string;
  memberNumber: string;
  name: string;
  email: string;
  category: MemberCategory;
  joinedAt: string;
  validUntil: string;
  maxBorrowLimit: number;
  activeLoanCount?: number;
}

export interface LoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  memberName: string;
  memberNumber: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string;
  status: 'aktif' | 'dikembalikan';
}

export interface ReadingNote {
  id: string;
  bookId: string;
  chapterTitle: string;
  content: string;
  createdAt: string;
}

export interface ReadingProgress {
  chapterIndex: number;
  completedChapters: string[];
  lastReadAt: string;
}

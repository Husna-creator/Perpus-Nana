import { BOOKS_CATALOG } from '../data/books';
import {
  Book,
  LoanRecord,
  Member,
  ReadingNote,
  ReadingProgress,
} from '../types/library';

const KEYS = {
  BOOKS: 'lentera_books_v1',
  MEMBERS: 'lentera_members_v1',
  CURRENT_MEMBER_ID: 'lentera_current_member_id_v1',
  LOANS: 'lentera_loans_v1',
  SAVED_BY_USER: 'lentera_saved_by_user_v1',
  PROGRESS_BY_USER: 'lentera_progress_by_user_v1',
  NOTES_BY_USER: 'lentera_notes_by_user_v1',
  GOAL_BY_USER: 'lentera_goal_by_user_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildDefaultBooks(): Book[] {
  return BOOKS_CATALOG.map((book) => ({
    ...book,
    availableCopies: book.availableCopies ?? book.totalCopies,
  }));
}

export function loadLocalBooks(): Book[] {
  const stored = readJson<Book[] | null>(KEYS.BOOKS, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  const defaults = buildDefaultBooks();
  writeJson(KEYS.BOOKS, defaults);
  return defaults;
}

export function saveLocalBooks(books: Book[]): void {
  writeJson(KEYS.BOOKS, books);
}

export function loadLocalMembers(): Member[] {
  return readJson<Member[]>(KEYS.MEMBERS, []);
}

export function saveLocalMembers(members: Member[]): void {
  writeJson(KEYS.MEMBERS, members);
}

export function loadCurrentMemberId(): string | null {
  try {
    return localStorage.getItem(KEYS.CURRENT_MEMBER_ID);
  } catch {
    return null;
  }
}

export function saveCurrentMemberId(memberId: string | null): void {
  try {
    if (memberId) {
      localStorage.setItem(KEYS.CURRENT_MEMBER_ID, memberId);
    } else {
      localStorage.removeItem(KEYS.CURRENT_MEMBER_ID);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalLoans(): LoanRecord[] {
  return readJson<LoanRecord[]>(KEYS.LOANS, []);
}

export function saveLocalLoans(loans: LoanRecord[]): void {
  writeJson(KEYS.LOANS, loans);
}

export function loadSavedBookIds(scopeKey: string): string[] {
  const map = readJson<Record<string, string[]>>(KEYS.SAVED_BY_USER, {});
  return Array.isArray(map[scopeKey]) ? map[scopeKey] : [];
}

export function saveSavedBookIds(scopeKey: string, ids: string[]): void {
  const map = readJson<Record<string, string[]>>(KEYS.SAVED_BY_USER, {});
  map[scopeKey] = ids;
  writeJson(KEYS.SAVED_BY_USER, map);
}

export function loadReadingProgress(scopeKey: string): Record<string, ReadingProgress> {
  const map = readJson<Record<string, Record<string, ReadingProgress>>>(
    KEYS.PROGRESS_BY_USER,
    {}
  );
  return map[scopeKey] ?? {};
}

export function saveReadingProgress(
  scopeKey: string,
  progress: Record<string, ReadingProgress>
): void {
  const map = readJson<Record<string, Record<string, ReadingProgress>>>(
    KEYS.PROGRESS_BY_USER,
    {}
  );
  map[scopeKey] = progress;
  writeJson(KEYS.PROGRESS_BY_USER, map);
}

export function loadReadingNotes(scopeKey: string): ReadingNote[] {
  const map = readJson<Record<string, ReadingNote[]>>(KEYS.NOTES_BY_USER, {});
  return Array.isArray(map[scopeKey]) ? map[scopeKey] : [];
}

export function saveReadingNotes(scopeKey: string, notes: ReadingNote[]): void {
  const map = readJson<Record<string, ReadingNote[]>>(KEYS.NOTES_BY_USER, {});
  map[scopeKey] = notes;
  writeJson(KEYS.NOTES_BY_USER, map);
}

export function loadMonthlyGoal(scopeKey: string): number {
  const map = readJson<Record<string, number>>(KEYS.GOAL_BY_USER, {});
  const val = map[scopeKey];
  return typeof val === 'number' && val >= 1 ? val : 4;
}

export function saveMonthlyGoal(scopeKey: string, goal: number): void {
  const map = readJson<Record<string, number>>(KEYS.GOAL_BY_USER, {});
  map[scopeKey] = goal;
  writeJson(KEYS.GOAL_BY_USER, map);
}

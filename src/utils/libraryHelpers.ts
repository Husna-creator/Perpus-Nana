export const MAX_BORROW_LIMIT = 3;
export const LOAN_DURATION_DAYS = 7;

export function generateMemberNumber(existingNumbers: string[]): string {
  const year = new Date().getFullYear();
  let candidate = '';
  do {
    const seq = Math.floor(1000 + Math.random() * 9000);
    candidate = `LP-${year}-${seq}`;
  } while (existingNumbers.includes(candidate));
  return candidate;
}

export function addDaysIso(isoDate: string, days: number): string {
  const date = new Date(isoDate);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function formatDateId(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function getDaysRemaining(dueDateIso: string): number {
  const now = new Date();
  const due = new Date(dueDateIso);
  const diffMs = due.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildAccessionNumber(index: number): string {
  const year = new Date().getFullYear();
  return `LP-${year}-${String(index + 1).padStart(3, '0')}`;
}

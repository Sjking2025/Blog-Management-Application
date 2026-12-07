/**
 * Formats a YYYY-MM-DD publish date string into a readable editorial date (e.g., "Dec 7, 2026").
 * Parses parts explicitly to avoid browser timezone offset shifts.
 */
export function formatPublishDate(dateString: string): string {
  if (!dateString) return '';

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString);
  if (!match) return dateString;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Returns today's local date in YYYY-MM-DD format for date input defaults.
 */
export function getTodayDateInputValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes an approximate reading time label from article length.
 */
export function estimateReadingTime(description: string): string {
  const words = description.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

import { formatDate, formatDateTime } from './dateUtils';

describe('date formatting', () => {
  test('formats date-only and MySQL datetime values', () => {
    expect(formatDate('2026-12-13')).toBe('13-DEC-2026');
    expect(formatDateTime('2026-12-13 21:04:05')).toBe('13-DEC-2026 21:04:05');
    expect(formatDateTime('2026-12-13T21:04:00')).toBe('13-DEC-2026 21:04:00');
  });

  test('converts timezone-aware timestamps to local date and time', () => {
    const timestamp = '2026-12-13T20:49:44.855+07:00';
    const localDate = new Date(timestamp);
    const months = [
      'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
      'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
    ];
    const pad = (part) => String(part).padStart(2, '0');
    const expected = `${pad(localDate.getDate())}-${months[localDate.getMonth()]}`
      + `-${localDate.getFullYear()} ${pad(localDate.getHours())}:${pad(localDate.getMinutes())}:${pad(localDate.getSeconds())}`;

    expect(formatDateTime(timestamp)).toBe(expected);
  });

  test('preserves values that are not recognizable dates', () => {
    expect(formatDateTime('not-a-date')).toBe('not-a-date');
    expect(formatDateTime('2026-02-31 10:00:00')).toBe('2026-02-31 10:00:00');
    expect(formatDateTime(null)).toBe('-');
  });
});

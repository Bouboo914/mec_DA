import {
  formatBatchExpiryDate,
  getBatchExpiryStatus,
  sortBatchesByExpiry,
} from './batchUtils';

describe('batch expiry helpers', () => {
  const today = new Date(2026, 0, 1, 12);

  test('marks expired and soon-to-expire dates but not dates outside the 90-day window', () => {
    expect(getBatchExpiryStatus('2025-12-31', today)).toBe('expired');
    expect(getBatchExpiryStatus('2026-03-31', today)).toBe('expiring');
    expect(getBatchExpiryStatus('2026-04-02', today)).toBeNull();
  });

  test('ignores missing and invalid expiry dates', () => {
    expect(getBatchExpiryStatus(null, today)).toBeNull();
    expect(getBatchExpiryStatus('2026-02-31', today)).toBeNull();
  });

  test('formats date-only values and sorts missing or invalid dates last', () => {
    expect(formatBatchExpiryDate('2026-02-03')).toBe('03-FEB-2026');
    expect(sortBatchesByExpiry([
      { id: 1, expiry_date: null },
      { id: 2, expiry_date: '2027-01-01' },
      { id: 3, expiry_date: '2026-01-01' },
    ]).map((batch) => batch.id)).toEqual([3, 2, 1]);
  });
});

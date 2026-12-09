const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
export const BATCH_EXPIRY_WARNING_DAYS = 90;

function getExpiryDateParts(value) {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
    };
  }

  const text = String(value).trim();
  const dateParts = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!dateParts) return null;
  const year = Number(dateParts[1]);
  const month = Number(dateParts[2]);
  const day = Number(dateParts[3]);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarDate.getUTCFullYear() !== year
    || calendarDate.getUTCMonth() !== month - 1
    || calendarDate.getUTCDate() !== day
  ) {
    return null;
  }

  if (/(?:Z|[+-]\d{2}:\d{2})$/i.test(text)) {
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return null;
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }

  return {
    year,
    month,
    day,
  };
}

function getExpiryTime(value) {
  const date = getExpiryDateParts(value);
  return date
    ? Date.UTC(date.year, date.month - 1, date.day)
    : Number.POSITIVE_INFINITY;
}

export function formatBatchExpiryDate(value) {
  const date = getExpiryDateParts(value);
  if (!date) return value ? String(value) : '-';

  const pad = (part) => String(part).padStart(2, '0');
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

export function getBatchExpiryStatus(value, now = new Date()) {
  const expiry = getExpiryDateParts(value);
  if (!expiry) return null;

  const expiryTime = Date.UTC(expiry.year, expiry.month - 1, expiry.day);
  const todayTime = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const daysUntilExpiry = Math.floor((expiryTime - todayTime) / DAY_IN_MILLISECONDS);

  if (daysUntilExpiry < 0) return 'expired';
  return daysUntilExpiry <= BATCH_EXPIRY_WARNING_DAYS ? 'expiring' : null;
}

export function getBatchExpiryLabel(value) {
  const status = getBatchExpiryStatus(value);
  if (status === 'expired') return 'Đã hết hạn';
  if (status === 'expiring') return 'Sắp hết hạn';
  return '';
}

export function formatBatchOptionLabel(batch) {
  const expiryLabel = getBatchExpiryLabel(batch.expiry_date);
  const statusLabel = expiryLabel ? ` - ${expiryLabel}` : '';
  return `#${batch.id} - lô ${batch.batch_number} - thuốc ${batch.medicine_id}`
    + ` - HSD ${formatBatchExpiryDate(batch.expiry_date)}${statusLabel}`;
}

export function sortBatchesByExpiry(batches) {
  return [...batches].sort((first, second) => (
    getExpiryTime(first.expiry_date) - getExpiryTime(second.expiry_date)
    || Number(first.id) - Number(second.id)
  ));
}

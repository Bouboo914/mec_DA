const MONTHS = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

function getDateParts(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
      hour: value.getHours(),
      minute: value.getMinutes(),
      second: value.getSeconds(),
      hasTime: true,
    };
  }
  if (value === null || value === undefined || value === '') return null;

  const text = String(value).trim();
  const match = text.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:\d{2})?$/i,
  );
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarDate.getUTCFullYear() !== year
    || calendarDate.getUTCMonth() !== month - 1
    || calendarDate.getUTCDate() !== day
  ) {
    return null;
  }

  const hasTime = match[4] !== undefined;
  if (match[7]) {
    const date = new Date(text.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return null;
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      hasTime,
    };
  }

  const parts = {
    year,
    month,
    day,
    hour: Number(match[4] || 0),
    minute: Number(match[5] || 0),
    second: Number(match[6] || 0),
    hasTime,
  };
  if (
    parts.hour > 23
    || parts.minute > 59
    || parts.second > 59
  ) {
    return null;
  }

  return parts;
}

function formatParts(parts, includeTime) {
  const pad = (part) => String(part).padStart(2, '0');
  const date = `${pad(parts.day)}-${MONTHS[parts.month - 1]}-${parts.year}`;
  if (!includeTime || !parts.hasTime) return date;
  return `${date} ${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

export function formatDate(value) {
  const parts = getDateParts(value);
  return parts ? formatParts(parts, false) : (value ? String(value) : '-');
}

export function formatDateTime(value) {
  const parts = getDateParts(value);
  return parts ? formatParts(parts, true) : (value ? String(value) : '-');
}

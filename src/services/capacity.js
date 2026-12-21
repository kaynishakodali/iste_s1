export const MAX_EVENT_CAPACITY = 5000;
export const MAX_SEATS_PER_REGISTRATION = 8;
export const EVENT_CAPACITY_ERROR =
  `Capacity must be a whole number from 1 to ${MAX_EVENT_CAPACITY.toLocaleString('en-US')}.`;
export const SEAT_QUANTITY_ERROR =
  `Enter a whole number from 1 to ${MAX_SEATS_PER_REGISTRATION}. You can register for a maximum of ${MAX_SEATS_PER_REGISTRATION} seats per booking.`;

export function isValidEventCapacity(value) {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!/^\d+$/.test(normalized)) return false;
    value = Number(normalized);
  }

  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 1 &&
    value <= MAX_EVENT_CAPACITY
  );
}

export function isValidSeatQuantity(value) {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!/^\d+$/.test(normalized)) return false;
    value = Number(normalized);
  }

  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 1 &&
    value <= MAX_SEATS_PER_REGISTRATION
  );
}

export function formatCount(value) {
  if (value === null || value === undefined || value === '') return '—';

  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim()
        ? Number(value)
        : NaN;

  if (Number.isFinite(numeric)) {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 20,
    }).format(numeric);
  }

  return String(value);
}

export function getRemainingSeats(capacity, registrationCount) {
  if (!isValidEventCapacity(capacity)) return 0;

  const count = Number(registrationCount);
  if (!Number.isFinite(count)) return 0;
  return Math.max(0, Number(capacity) - Math.max(0, count));
}

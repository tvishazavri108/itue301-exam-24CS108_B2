const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const ALLOWED_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const NEXT_STATUS_MAP = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

/**
 * Computes appointment fee from doctor's consultationFee and visitType.
 * Video consultations receive a 20% discount (80% rounded to nearest rupee).
 */
function calculateFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

/**
 * Parses a date string (YYYY-MM-DD or ISO) and normalizes it to UTC midnight.
 * Returns null if the input cannot be parsed as a valid date.
 */
function normalizeDateUTC(dateInput) {
  if (!dateInput) return null;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [year, month, day] = dateInput.trim().split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

/**
 * Returns today's date normalized to 00:00:00.000 UTC.
 */
function getTodayMidnightUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  ALLOWED_STATUSES,
  NEXT_STATUS_MAP,
  calculateFee,
  normalizeDateUTC,
  getTodayMidnightUTC,
};

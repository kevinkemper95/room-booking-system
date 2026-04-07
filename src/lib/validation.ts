// Validation functions for booking system

export const OPENING_HOUR = 7;
export const CLOSING_HOUR = 21;
export const MIN_DURATION = 1;
export const MAX_DURATION = 6;
export const MAX_BOOKING_DAYS_AHEAD = 7;

export interface ValidationError {
  field: string;
  message: string;
}

export function getCurrentDate(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

export function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date(getCurrentDate());
  return date >= today;
}

export function isMaxSevenDaysAhead(dateString: string): boolean {
  const today = new Date(getCurrentDate());
  const bookingDate = new Date(dateString);
  const daysAhead = Math.floor((bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return daysAhead >= 0 && daysAhead <= MAX_BOOKING_DAYS_AHEAD;
}

export function validateBookingInput(
  name: string,
  date: string,
  startHour: number,
  duration: number
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate name
  if (!name || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Name ist erforderlich' });
  }

  // Validate date
  if (!date) {
    errors.push({ field: 'date', message: 'Datum ist erforderlich' });
  } else if (!isMaxSevenDaysAhead(date)) {
    errors.push({ field: 'date', message: 'Buchung muss innerhalb der nächsten 7 Tage liegen' });
  }

  // Validate startHour
  if (startHour < OPENING_HOUR || startHour >= CLOSING_HOUR) {
    errors.push({ field: 'startHour', message: 'Ungültige Startzeit' });
  }

  // Validate duration
  if (duration < MIN_DURATION || duration > MAX_DURATION) {
    errors.push({
      field: 'duration',
      message: `Dauer muss zwischen ${MIN_DURATION} und ${MAX_DURATION} Stunden liegen`,
    });
  }

  // Validate end time doesn't exceed closing hour
  if (startHour + duration > CLOSING_HOUR) {
    errors.push({
      field: 'duration',
      message: `Buchung endet nach Schließungszeit (${CLOSING_HOUR}:00)`,
    });
  }

  return errors;
}

export function getAvailableHours(): number[] {
  const hours: number[] = [];
  for (let i = OPENING_HOUR; i < CLOSING_HOUR; i++) {
    hours.push(i);
  }
  return hours;
}

export function getAvailableDurations(): number[] {
  return Array.from({ length: MAX_DURATION - MIN_DURATION + 1 }, (_, i) => i + MIN_DURATION);
}

export function getAvailableDurationsForSlot(
  startHour: number,
  bookings: Array<{ startHour: number; duration: number }> = []
): number[] {
  // Find the next booked hour after the start hour
  let maxHourAvailable = CLOSING_HOUR;

  const sortedBookings = bookings.sort((a, b) => a.startHour - b.startHour);

  for (const booking of sortedBookings) {
    if (booking.startHour >= startHour) {
      maxHourAvailable = booking.startHour;
      break;
    }
  }

  // Calculate max duration: until next booking or CLOSING_HOUR, but max 6 hours
  const maxDurationUntilBooking = maxHourAvailable - startHour;
  const maxAllowedDuration = Math.min(maxDurationUntilBooking, MAX_DURATION);

  const durations: number[] = [];
  for (let i = MIN_DURATION; i <= maxAllowedDuration; i++) {
    durations.push(i);
  }

  return durations.length > 0 ? durations : [MIN_DURATION];
}

export function formatTime(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

export interface Booking {
  id: string;
  date: string;
  startHour: number;
  duration: number;
  name: string;
  purpose?: string;
  cancellationToken: string;
  createdAt: string;
}

// Ensure data directory exists
export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Load bookings from JSON file
export function loadBookings(): Booking[] {
  ensureDataDir();
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const data = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading bookings:', error);
  }
  return [];
}

// Save bookings to JSON file
export function saveBookings(bookings: Booking[]) {
  ensureDataDir();
  try {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
  } catch (error) {
    console.error('Error saving bookings:', error);
    throw error;
  }
}

// Generate random cancellation token
export function generateCancellationToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Get booking by ID and cancellation token
export function getBookingByCancellationToken(id: string, token: string): Booking | null {
  const bookings = loadBookings();
  return bookings.find(b => b.id === id && b.cancellationToken === token) || null;
}

// Get all bookings for a date
export function getBookingsByDate(date: string): Booking[] {
  const bookings = loadBookings();
  return bookings.filter(b => b.date === date);
}

// Check if time slot is available
export function isTimeSlotAvailable(
  date: string,
  startHour: number,
  duration: number,
  excludeId?: string
): boolean {
  const bookings = getBookingsByDate(date).filter(b => !excludeId || b.id !== excludeId);
  const requestedEnd = startHour + duration;

  for (const booking of bookings) {
    const bookingEnd = booking.startHour + booking.duration;
    // Check for overlap
    if (!(requestedEnd <= booking.startHour || startHour >= bookingEnd)) {
      return false;
    }
  }
  return true;
}

// Create new booking
export function createBooking(
  date: string,
  startHour: number,
  duration: number,
  name: string,
  purpose?: string
): Booking {
  const bookings = loadBookings();
  const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
  
  const booking: Booking = {
    id,
    date,
    startHour,
    duration,
    name,
    purpose: purpose || '',
    cancellationToken: generateCancellationToken(),
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}

// Delete booking
export function deleteBooking(id: string, token: string): boolean {
  const bookings = loadBookings();
  const index = bookings.findIndex(b => b.id === id && b.cancellationToken === token);
  
  if (index !== -1) {
    bookings.splice(index, 1);
    saveBookings(bookings);
    return true;
  }
  return false;
}

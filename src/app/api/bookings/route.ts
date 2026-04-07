import { NextRequest, NextResponse } from 'next/server';
import {
  loadBookings,
  getBookingsByDate,
  isTimeSlotAvailable,
  createBooking,
  deleteBooking,
} from '@/lib/storage';
import { validateBookingInput, getCurrentDate } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');

  if (!date) {
    return NextResponse.json({ error: 'Date parameter required' }, { status: 400 });
  }

  const bookings = getBookingsByDate(date);
  return NextResponse.json(bookings);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, startHour, duration, name, purpose } = body;

    // Validate input
    const errors = validateBookingInput(name, date, startHour, duration);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    // Check if slot is available
    if (!isTimeSlotAvailable(date, startHour, duration)) {
      return NextResponse.json(
        { error: 'Zeitslot ist nicht verfügbar oder überlappt mit einer bestehenden Buchung' },
        { status: 409 }
      );
    }

    // Create booking
    const booking = createBooking(date, startHour, duration, name, purpose);

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const token = searchParams.get('token');

    if (!id || !token) {
      return NextResponse.json(
        { error: 'ID and token parameters required' },
        { status: 400 }
      );
    }

    const deleted = deleteBooking(id, token);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Booking not found or invalid token' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting booking:', error);
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
  }
}

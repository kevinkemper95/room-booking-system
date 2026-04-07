'use client';

import { useState, useEffect } from 'react';
import DatePicker from '@/components/DatePicker';
import TimeSlots, { BookingSlot } from '@/components/TimeSlots';
import BookingForm from '@/components/BookingForm';
import CancellationLink from '@/components/CancellationLink';
import { getCurrentDate } from '@/lib/validation';

interface BookingResponse {
  id: string;
  date: string;
  startHour: number;
  duration: number;
  name: string;
  purpose?: string;
  cancellationToken: string;
  createdAt: string;
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState('');
  const [bookings, setBookings] = useState<BookingSlot[]>([]);
  const [allBookingsByDate, setAllBookingsByDate] = useState<{ [date: string]: BookingSlot[] }>({});
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [successBooking, setSuccessBooking] = useState<BookingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    setSelectedDate(getCurrentDate());
    fetchAllDaysBookings();
  }, []);

  const fetchAllDaysBookings = async () => {
    try {
      const today = getCurrentDate();
      const bookingsByDate: { [date: string]: BookingSlot[] } = {};

      // Fetch bookings for all 8 days
      for (let i = 0; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        try {
          const response = await fetch(`/api/bookings?date=${dateStr}`);
          if (response.ok) {
            const data = await response.json();
            bookingsByDate[dateStr] = data;
          }
        } catch (error) {
          console.error(`Error fetching bookings for ${dateStr}:`, error);
        }
      }

      setAllBookingsByDate(bookingsByDate);
    } catch (error) {
      console.error('Error fetching all days bookings:', error);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchBookings();
    }
  }, [selectedDate]);

  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const response = await fetch(`/api/bookings?date=${selectedDate}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleTimeSlotClick = (hour: number) => {
    setSelectedHour(hour);
    setShowBookingForm(true);
    setBookingError('');
  };

  const handleBookingSubmit = async (data: {
    name: string;
    purpose?: string;
    duration: number;
  }) => {
    if (selectedHour === null) return;

    try {
      setIsLoading(true);
      setBookingError('');

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          startHour: selectedHour,
          duration: data.duration,
          name: data.name,
          purpose: data.purpose,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors && result.errors.length > 0) {
          setBookingError(result.errors[0].message);
        } else {
          setBookingError(result.error || 'Buchung fehlgeschlagen');
        }
        return;
      }

      setSuccessBooking(result);
      setShowBookingForm(false);
      setSelectedHour(null);
      await fetchBookings();
      await fetchAllDaysBookings();
    } catch (error) {
      console.error('Error creating booking:', error);
      setBookingError('Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseForm = () => {
    setShowBookingForm(false);
    setSelectedHour(null);
    setBookingError('');
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedHour(null);
  };

  const handleCloseCancellation = () => {
    setSuccessBooking(null);
  };

  return (
    <div className="min-h-screen bg-[#edfafa] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="bg-[#0a75c4] rounded-lg shadow-lg p-8 text-white">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">📚</span>
              <h1 className="text-4xl font-bold">
                Gruppenraum Buchungssystem
              </h1>
            </div>
            <p className="text-blue-100 text-lg">Universitätsbibliothek Paderborn</p>
          </div>
        </header>

        {/* Date Picker */}
        <DatePicker selectedDate={selectedDate} onDateChange={handleDateChange} bookings={allBookingsByDate} />

        {/* Main Content - Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left Column - Time Slots (takes 2 columns on large screens) */}
          <div className="lg:col-span-2">
            {loadingBookings ? (
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <p className="text-gray-600">Lädt verfügbare Slots...</p>
              </div>
            ) : (
              <TimeSlots bookings={bookings} onTimeSlotClick={handleTimeSlotClick} selectedHour={selectedHour} selectedDate={selectedDate} />
            )}
          </div>

          {/* Right Column - Booking Form (Sticky on Desktop) */}
          <div className="lg:col-span-1">
            {showBookingForm && selectedHour !== null ? (
              <div className="sticky top-6">
                <BookingForm
                  date={selectedDate}
                  startHour={selectedHour}
                  onClose={handleCloseForm}
                  onSubmit={handleBookingSubmit}
                  isLoading={isLoading}
                  error={bookingError}
                  isPanel={true}
                  bookings={bookings}
                />
              </div>
            ) : (
              <div className="hidden lg:block bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 text-center sticky top-6 border-2 border-blue-200 shadow-md">
                <div className="flex items-center justify-center min-h-96">
                  <p className="text-sm text-gray-600">
                    📅 Wählen Sie einen Zeitslot aus, um zu buchen
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Form Modal (for mobile only) */}
      {showBookingForm && selectedHour !== null && (
        <div className="lg:hidden">
          <BookingForm
            date={selectedDate}
            startHour={selectedHour}
            onClose={handleCloseForm}
            onSubmit={handleBookingSubmit}
            isLoading={isLoading}
            error={bookingError}
            isPanel={false}
          />
        </div>
      )}

      {/* Success Modal */}
      {successBooking && (
        <CancellationLink
          bookingId={successBooking.id}
          cancellationToken={successBooking.cancellationToken}
          name={successBooking.name}
          date={successBooking.date}
          startHour={successBooking.startHour}
          duration={successBooking.duration}
          onClose={handleCloseCancellation}
        />
      )}
    </div>
  );
}

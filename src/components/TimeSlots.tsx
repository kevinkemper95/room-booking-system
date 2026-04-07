'use client';

import { useMemo } from 'react';
import { formatTime, OPENING_HOUR, CLOSING_HOUR, getCurrentDate } from '@/lib/validation';

export interface BookingSlot {
  id: string;
  date: string;
  startHour: number;
  duration: number;
  name: string;
  purpose?: string;
  cancellationToken: string;
  createdAt: string;
}

interface TimeSlotsProps {
  bookings: BookingSlot[];
  onTimeSlotClick: (hour: number) => void;
  selectedHour?: number | null;
  selectedDate: string;
}

export default function TimeSlots({ bookings, onTimeSlotClick, selectedHour, selectedDate }: TimeSlotsProps) {
  const hours = useMemo(() => {
    const result = [];
    for (let i = OPENING_HOUR; i < CLOSING_HOUR; i++) {
      result.push(i);
    }
    return result;
  }, []);

  const isSlotBooked = (hour: number): boolean => {
    return bookings.some(
      (booking) => hour >= booking.startHour && hour < booking.startHour + booking.duration
    );
  };

  const isSlotInPast = (hour: number): boolean => {
    const today = getCurrentDate();
    if (selectedDate !== today) {
      return false;
    }
    const now = new Date();
    return hour < now.getHours();
  };

  const getBookingInfo = (hour: number): BookingSlot | undefined => {
    return bookings.find(
      (booking) => hour >= booking.startHour && hour < booking.startHour + booking.duration
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-[#0025AA] mb-4">Verfügbare Zeitslots:</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {hours.map((hour) => {
          const booked = isSlotBooked(hour);
          const inPast = isSlotInPast(hour);
          const bookingInfo = getBookingInfo(hour);
          const isSelected = selectedHour === hour;
          const isDisabled = booked || inPast;

          return (
            <div
              key={hour}
              onClick={() => !isDisabled && onTimeSlotClick(hour)}
              className={`p-4 rounded-lg transition-all ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-md border-2 border-emerald-900'
                  : inPast
                  ? 'bg-gray-200 border-2 border-gray-400 text-gray-600 cursor-not-allowed'
                  : booked
                  ? 'bg-rose-50 border-2 border-rose-500 text-rose-900 cursor-not-allowed'
                  : 'bg-emerald-50 border-2 border-emerald-500 text-emerald-900 hover:shadow-lg hover:scale-105 transform cursor-pointer'
              }`}
            >
              <div className="font-bold text-center text-sm">{formatTime(hour)} – {formatTime(hour + 1)}</div>
              <div className="text-xs text-center mt-1">
                {inPast ? 'Vorbei' : booked ? 'Belegt' : 'Frei'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

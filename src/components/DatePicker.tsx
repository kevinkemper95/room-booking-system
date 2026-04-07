'use client';

import { useMemo } from 'react';
import { getCurrentDate, MAX_BOOKING_DAYS_AHEAD, OPENING_HOUR, CLOSING_HOUR } from '@/lib/validation';
import { BookingSlot } from './TimeSlots';

function getCurrentHour(): number {
  return new Date().getHours();
}

interface DatePickerProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  bookings?: { [date: string]: BookingSlot[] };
}

export default function DatePicker({ selectedDate, onDateChange, bookings = {} }: DatePickerProps) {
  const days = useMemo(() => {
    const result = [];
    const today = getCurrentDate();
    const todayDate = new Date(today);
    const currentHour = getCurrentHour();

    for (let i = 0; i < MAX_BOOKING_DAYS_AHEAD + 1; i++) {
      const date = new Date(todayDate);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Count available slots for this date
      const dayBookings = bookings[dateStr] || [];
      const totalSlots = CLOSING_HOUR - OPENING_HOUR;
      const bookedHours = new Set<number>();
      const pastHours = new Set<number>();
      
      // Mark past hours as unavailable (only for today)
      if (dateStr === today) {
        for (let h = OPENING_HOUR; h < currentHour; h++) {
          pastHours.add(h);
        }
      }
      
      dayBookings.forEach((booking) => {
        for (let h = booking.startHour; h < booking.startHour + booking.duration; h++) {
          bookedHours.add(h);
        }
      });
      
      const availableSlots = totalSlots - bookedHours.size - pastHours.size;
      const weekday = date.toLocaleDateString('de-DE', { weekday: 'short' });
      const day = date.toLocaleDateString('de-DE', { day: 'numeric' });
      const month = date.toLocaleDateString('de-DE', { month: 'numeric' });
      const year = date.toLocaleDateString('de-DE', { year: 'numeric' });

      result.push({
        date: dateStr,
        label: `${weekday} ${day}.${month}.${year}`,
        availableSlots,
        totalSlots,
      });
    }
    return result;
  }, [bookings]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold text-[#0025AA] mb-4">Termin auswählen</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {days.map(({ date, label, availableSlots, totalSlots }) => {
          const isSelected = selectedDate === date;
          const isAvailable = availableSlots > 0;

          return (
            <button
              key={date}
              onClick={() => onDateChange(date)}
              className={`p-3 rounded-lg font-medium transition-all text-center ${
                isSelected && isAvailable
                  ? 'bg-emerald-600 text-white border-2 border-emerald-900 shadow-md'
                  : isSelected && !isAvailable
                  ? 'bg-rose-600 text-white border-2 border-rose-900 shadow-md'
                  : isAvailable
                  ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-rose-50 border-2 border-rose-300 text-rose-900 hover:bg-rose-100'
              }`}
            >
              <div className="text-sm font-semibold">{label}</div>
              <div className="text-xs mt-1">
                {isAvailable ? `${availableSlots} Slots` : 'Voll'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

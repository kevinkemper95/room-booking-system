'use client';

import { useState, FormEvent } from 'react';
import { formatTime, getAvailableDurations, getAvailableDurationsForSlot, validateBookingInput } from '@/lib/validation';

interface BookingFormProps {
  date: string;
  startHour: number;
  onClose: () => void;
  onSubmit: (data: { name: string; purpose?: string; duration: number }) => Promise<void>;
  isLoading: boolean;
  error?: string;
  isPanel?: boolean;
  bookings?: Array<{ startHour: number; duration: number }>;
}

export default function BookingForm({
  date,
  startHour,
  onClose,
  onSubmit,
  isLoading,
  error,
  isPanel = false,
  bookings = [],
}: BookingFormProps) {
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [duration, setDuration] = useState(1);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const availableDurations = getAvailableDurationsForSlot(startHour, bookings);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationErrors({});

    const errors = validateBookingInput(name, date, startHour, duration);
    if (errors.length > 0) {
      const errorMap: Record<string, string> = {};
      errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setValidationErrors(errorMap);
      return;
    }

    try {
      await onSubmit({ name, purpose, duration });
    } catch (err) {
      console.error('Booking error:', err);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name Field */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ihr Name"
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 text-gray-900 placeholder:text-gray-400 ${
            validationErrors.name
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-emerald-500'
          }`}
          disabled={isLoading}
        />
        {validationErrors.name && (
          <p className="text-red-500 text-xs mt-1">{validationErrors.name}</p>
        )}
      </div>

      {/* Duration Field */}
      <div>
        <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
          Dauer <span className="text-red-500">*</span>
        </label>
        <select
          id="duration"
          value={duration}
          onChange={(e) => {
            const newDuration = parseInt(e.target.value);
            setDuration(newDuration);
            setValidationErrors((prev) => {
              const newErrors = { ...prev };
              delete newErrors.duration;
              return newErrors;
            });
          }}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 text-gray-900 ${
            validationErrors.duration
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-emerald-500'
          }`}
          disabled={isLoading}
        >
          {availableDurations.map((d) => (
            <option key={d} value={d}>
              {d} {d === 1 ? 'Stunde' : 'Stunden'}
            </option>
          ))}
        </select>
        {validationErrors.duration && (
          <p className="text-red-500 text-xs mt-1">{validationErrors.duration}</p>
        )}
        <p className="text-gray-500 text-xs mt-1">Endet um {formatTime(startHour + duration)}</p>
      </div>

      {/* Purpose Field */}
      <div>
        <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 mb-1">
          Verwendungszweck <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          id="purpose"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="z.B. Gruppenprojekt, Studiengruppe..."
          rows={isPanel ? 2 : 3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 placeholder:text-gray-400"
          disabled={isLoading}
        />
      </div>

      {/* Error Message */}
      {(error || validationErrors.general) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="text-sm font-medium">{error || validationErrors.general}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className={`${isPanel ? 'grid grid-cols-2 gap-3' : 'flex gap-3'} pt-4`}>
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className={`${isPanel ? '' : 'flex-1'} px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition disabled:opacity-50`}
        >
          Abbrechen
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className={`${isPanel ? '' : 'flex-1'} px-4 py-2 text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 font-medium transition disabled:opacity-50`}
        >
          {isLoading ? 'Wird gebucht...' : 'Buchen'}
        </button>
      </div>
    </form>
  );

  // Panel Version (für Desktop - sticky rechts)
  if (isPanel) {
    return (
      <div className="bg-white rounded-lg shadow-lg border-2 border-blue-400 overflow-hidden">
        <div className="bg-gradient-to-r bg-[#0a75c4] text-white p-6">
          <h2 className="text-2xl font-bold">Zeitslot buchen</h2>
          <p className="text-blue-100 text-sm mt-1">
            {date} • {formatTime(startHour)} - {formatTime(startHour + duration)}
          </p>
        </div>
        <div className="p-6">{formContent}</div>
      </div>
    );
  }

  // Modal Version (für Mobile - volles Overlay)
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
          <h2 className="text-2xl font-bold">Zeitslot buchen</h2>
          <p className="text-blue-100 text-sm mt-1">
            {date} | {formatTime(startHour)} - {formatTime(startHour + duration)}
          </p>
        </div>
        <div className="p-6">{formContent}</div>
      </div>
    </div>
  );
}

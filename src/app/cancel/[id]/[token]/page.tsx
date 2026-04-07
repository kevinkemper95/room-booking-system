'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface BookingDetail {
  id: string;
  date: string;
  startHour: number;
  duration: number;
  name: string;
  purpose?: string;
}

export default function CancelPage() {
  const params = useParams();
  const id = params.id as string;
  const token = params.token as string;

  const [bookingDetails, setBookingDetails] = useState<BookingDetail | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Fetch booking details using a simple endpoint
    const fetchBookingDetails = async () => {
      try {
        // We'll need to create an endpoint to verify the booking before showing cancellation
        // For now, we'll do the cancellation directly
      } catch (err) {
        console.error(err);
      }
    };

    fetchBookingDetails();
  }, [id, token]);

  const handleCancellation = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await fetch(`/api/bookings?id=${id}&token=${token}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCancelled(true);
      } else {
        const data = await response.json();
        setError(data.error || 'Stornierung fehlgeschlagen. Der Link ist möglicherweise ungültig.');
      }
    } catch (err) {
      console.error('Cancellation error:', err);
      setError('Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          {cancelled ? (
            // Success state
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Stornierung erfolgreich</h1>
              <p className="text-gray-600 mb-6">
                Ihre Buchung wurde erfolgreich storniert. Der Termin ist nun wieder verfügbar.
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
              >
                Zurück zur Startseite
              </Link>
            </div>
          ) : (
            // Cancellation dialog
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-6">Buchung stornieren?</h1>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-6">
                <p className="text-sm font-medium">⚠️ Achtung</p>
                <p className="text-xs mt-1">
                  Diese Aktion kann nicht rückgängig gemacht werden. Der Zeitslot wird wieder
                  verfügbar.
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={handleCancellation}
                  disabled={isLoading}
                  className="w-full px-4 py-3 text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Wird storniert...' : 'Buchung stornieren'}
                </button>
                <Link
                  href="/"
                  className="block text-center px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Abbrechen
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

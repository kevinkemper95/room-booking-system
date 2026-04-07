'use client';

import { useState } from 'react';
import { formatTime } from '@/lib/validation';

interface CancellationLinkProps {
  bookingId: string;
  cancellationToken: string;
  name: string;
  date: string;
  startHour: number;
  duration: number;
  onClose: () => void;
}

export default function CancellationLink({
  bookingId,
  cancellationToken,
  name,
  date,
  startHour,
  duration,
  onClose,
}: CancellationLinkProps) {
  const [copied, setCopied] = useState(false);

  // Create cancellation URL
  const cancellationUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/cancel/${bookingId}/${cancellationToken}`
      : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(cancellationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="bg-gradient-to-r rounded-t-lg from-emerald-600 to-emerald-700 text-white p-6">
          <h2 className="text-2xl font-bold">✓ Buchung erfolgreich!</h2>
          <p className="text-emerald-100 text-sm mt-1">Ihre Reservierung wurde bestätigt</p>
        </div>

        <div className="p-6 space-y-4">
          {/* Booking Details */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Datum:</span>
              <span className="font-semibold text-gray-800">{date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Zeit:</span>
              <span className="font-semibold text-gray-800">
                {formatTime(startHour)} - {formatTime(startHour + duration)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dauer:</span>
              <span className="font-semibold text-gray-800">
                {duration} {duration === 1 ? 'Stunde' : 'Stunden'}
              </span>
            </div>
          </div>

          {/* Cancellation Link */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stornierungslink <span className="text-gray-400">(speichern oder kopieren!)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cancellationUrl}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 truncate"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm"
              >
                {copied ? '✓ Kopiert' : 'Kopieren'}
              </button>
            </div>
            <p className="text-gray-500 text-xs mt-2">
              Mit diesem Link können Sie die Buchung später stornieren. Bitte speichern Sie diesen
              Link oder kopieren Sie ihn!
            </p>
          </div>

          {/* Information Box */}
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg">
            <p className="text-sm font-medium">ℹ️ Wichtig:</p>
            <p className="text-xs mt-1">
              Sie können diese Buchung jederzeit mit dem Stornierungslink rückgängig machen. Der
              Link ist eindeutig und kann nicht von anderen erraten werden.
            </p>
          </div>

          {/* Button */}
          <button
            onClick={onClose}
            className="w-full px-4 py-2 text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 font-medium transition-colors"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  );
}

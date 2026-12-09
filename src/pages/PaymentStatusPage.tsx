import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { bookingsApi } from '../api/bookings';
import { extractApiError } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import type { BookingStatus } from '../types/api';

export const PaymentStatusPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [status, setStatus] = useState<BookingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    if (!bookingId) return;
    setError(null);
    try {
      const res = await bookingsApi.getStatus(bookingId);
      setStatus(res.bookingStatus);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    if (status === 'PAYMENTS_PENDING') {
      const timer = setInterval(checkStatus, 3000);
      return () => clearInterval(timer);
    }
  }, [status, checkStatus]);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 animate-fade-slide">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        {loading ? (
          <div className="py-10 space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-[#C2593F]" />
            <p className="text-sm text-[#5A606D]">Checking payment &amp; booking status...</p>
          </div>
        ) : error ? (
          <div className="py-4 space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="font-display text-2xl font-semibold text-[#141619]">
              Could not verify booking
            </h1>
            <p className="text-sm text-[#5A606D]">{error}</p>
            <button
              onClick={checkStatus}
              className="inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {status === 'CONFIRMED' ? (
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            ) : status === 'CANCELLED' || status === 'EXPIRED' ? (
              <XCircle className="mx-auto h-14 w-14 text-rose-500" />
            ) : (
              <Clock className="mx-auto h-14 w-14 text-amber-500 animate-pulse" />
            )}

            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-[#5A606D]">
                Booking #{bookingId}
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold text-[#141619]">
                {status === 'CONFIRMED'
                  ? 'Reservation Confirmed!'
                  : status === 'PAYMENTS_PENDING'
                    ? 'Awaiting Payment Confirmation'
                    : status === 'CANCELLED'
                      ? 'Booking Cancelled'
                      : status === 'EXPIRED'
                        ? 'Reservation Expired'
                        : 'Payment Incomplete'}
              </h1>
              <div className="mt-3 flex justify-center">
                {status && <StatusBadge status={status} />}
              </div>
            </div>

            <p className="text-sm text-[#5A606D] max-w-md mx-auto">
              {status === 'CONFIRMED'
                ? 'Your payment has been processed and your rooms are confirmed. You can view or manage your reservation anytime in My Trips.'
                : status === 'PAYMENTS_PENDING'
                  ? 'If you just completed Stripe checkout, we are waiting for the webhook confirmation. This page refreshes automatically.'
                  : 'You can return to your trips or retry payment if your hold is still active.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={checkStatus}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-4 py-2.5 text-sm font-semibold text-[#141619] hover:bg-stone-100 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Status
              </button>
              {status !== 'CONFIRMED' && status !== 'CANCELLED' && status !== 'EXPIRED' && (
                <Link
                  to={`/bookings/${bookingId}`}
                  className="rounded-full bg-[#C2593F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A8462E]"
                >
                  Resume Checkout
                </Link>
              )}
              <Link
                to="/bookings"
                className="rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2a2e34]"
              >
                View My Trips
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

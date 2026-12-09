import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';
import { bookingsApi } from '../api/bookings';
import { usersApi } from '../api/users';
import { extractApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { formatDate, formatDateTime, formatINR } from '../lib/format';
import type { BookingDto } from '../types/api';

type FilterTab = 'ALL' | 'CONFIRMED' | 'ACTIVE' | 'CLOSED';

export const MyBookingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [cancelTarget, setCancelTarget] = useState<BookingDto | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await usersApi.getMyBookings();
      const sorted = [...data].sort((a, b) => b.id - a.id);
      setBookings(sorted);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(cancelTarget.id);
      showToast(
        `Booking #${cancelTarget.id} cancelled and refund initiated via Stripe.`,
        'success'
      );
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (filter === 'CONFIRMED') return b.bookingStatus === 'CONFIRMED';
    if (filter === 'ACTIVE') {
      return ['RESERVED', 'GUESTS_ADDED', 'PAYMENTS_PENDING'].includes(
        b.bookingStatus
      );
    }
    if (filter === 'CLOSED') {
      return ['CANCELLED', 'EXPIRED'].includes(b.bookingStatus);
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
            Reservations
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#141619]">
            My Trips
          </h1>
          <p className="mt-1 text-sm text-[#5A606D]">
            Track holds, complete Stripe checkout, or manage confirmed stays.
          </p>
        </div>

        <button
          onClick={loadBookings}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-[#141619] hover:bg-stone-100 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            { key: 'ALL', label: `All (${bookings.length})` },
            { key: 'CONFIRMED', label: 'Confirmed' },
            { key: 'ACTIVE', label: 'In Progress' },
            { key: 'CLOSED', label: 'Cancelled / Expired' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === tab.key
                ? 'bg-[#141619] text-white'
                : 'bg-white border border-stone-200 text-[#5A606D] hover:text-[#141619]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 rounded-2xl border border-stone-200 bg-white animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white/80 p-12 text-center">
          <Compass className="mx-auto h-9 w-9 text-[#C2593F]" />
          <h2 className="font-display mt-4 text-xl font-semibold text-[#141619]">
            No trips found
          </h2>
          <p className="mt-1 text-sm text-[#5A606D]">
            Explore curated hotels and book your next getaway.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2a2e34]"
          >
            Explore Hotels
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const isActionable = ['RESERVED', 'GUESTS_ADDED', 'PAYMENTS_PENDING'].includes(
              booking.bookingStatus
            );
            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs hover:border-stone-300 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono-code text-sm font-semibold text-[#141619]">
                        Booking #{booking.id}
                      </span>
                      <StatusBadge status={booking.bookingStatus} />
                      <span className="text-xs text-[#5A606D]">
                        Created {formatDateTime(booking.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#141619] pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-[#C2593F]" />
                        {formatDate(booking.checkInDate)} &rarr;{' '}
                        {formatDate(booking.checkOutDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#5A606D]">
                        <Users className="h-4 w-4" />
                        {booking.roomsCount} {booking.roomsCount === 1 ? 'room' : 'rooms'}
                      </span>
                      {booking.guests && booking.guests.length > 0 && (
                        <span className="text-xs text-[#5A606D]">
                          Guests: {booking.guests.map((g) => g.name).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 md:text-right">
                    <div className="mr-2">
                      <span className="block text-[11px] uppercase tracking-wider text-[#5A606D]">
                        Total
                      </span>
                      <span className="font-mono-code text-xl font-semibold text-[#141619]">
                        {formatINR(booking.amount)}
                      </span>
                    </div>

                    {isActionable && (
                      <Link
                        to={`/bookings/${booking.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A8462E]"
                      >
                        Complete Booking
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    {booking.bookingStatus === 'PAYMENTS_PENDING' && (
                      <Link
                        to={`/payments/${booking.id}/status`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-[#141619] hover:bg-stone-100"
                      >
                        Check Status
                      </Link>
                    )}

                    {booking.bookingStatus === 'CONFIRMED' && (
                      <button
                        onClick={() => setCancelTarget(booking)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel &amp; Refund
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => !cancelling && setCancelTarget(null)}
        title="Cancel Confirmed Booking"
        subtitle={cancelTarget ? `Booking #${cancelTarget.id}` : undefined}
      >
        <p className="text-sm text-[#5A606D]">
          Cancelling this booking will release your room inventory and initiate a full
          refund of{' '}
          <strong className="text-[#141619]">
            {formatINR(cancelTarget?.amount)}
          </strong>{' '}
          via Stripe. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={cancelling}
            onClick={() => setCancelTarget(null)}
            className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-[#141619] hover:bg-stone-100 cursor-pointer"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={cancelling}
            onClick={handleConfirmCancel}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
          >
            {cancelling ? 'Processing Refund...' : 'Confirm Cancellation'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  CreditCard,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { bookingsApi } from '../api/bookings';
import { usersApi } from '../api/users';
import { extractApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatINR } from '../lib/format';
import type { BookingDto, Gender, GuestDto } from '../types/api';

interface LocationState {
  booking?: BookingDto;
  hotelName?: string;
  roomType?: string;
}

export const BookingCheckoutPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const state = (location.state as LocationState | null) || {};
  const [booking, setBooking] = useState<BookingDto | null>(state.booking || null);
  const [guests, setGuests] = useState<GuestDto[]>([]);
  const [selectedGuestIds, setSelectedGuestIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingGuests, setSubmittingGuests] = useState(false);
  const [initiatingPayment, setInitiatingPayment] = useState(false);

  // Inline create guest form
  const [showNewGuestForm, setShowNewGuestForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestGender, setGuestGender] = useState<Gender | ''>('');
  const [guestDob, setGuestDob] = useState('');
  const [savingGuest, setSavingGuest] = useState(false);

  // Countdown tick
  const [nowMs, setNowMs] = useState(Date.now());

  const loadData = useCallback(async () => {
    if (!bookingId) return;
    setLoading(true);
    try {
      const [allMyBookings, savedGuests] = await Promise.all([
        usersApi.getMyBookings(),
        usersApi.getGuests(),
      ]);
      const found = allMyBookings.find((b) => String(b.id) === String(bookingId));
      if (found) {
        setBooking(found);
        if (found.guests && found.guests.length > 0) {
          setSelectedGuestIds(
            found.guests.map((g) => g.id).filter((id): id is number => Boolean(id))
          );
        }
      }
      setGuests(savedGuests);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [bookingId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingSeconds = useMemo(() => {
    if (!booking?.createdAt) return null;
    const created = new Date(booking.createdAt).getTime();
    if (Number.isNaN(created)) return null;
    const expiresAt = created + 10 * 60 * 1000;
    return Math.max(0, Math.floor((expiresAt - nowMs) / 1000));
  }, [booking?.createdAt, nowMs]);

  const toggleGuest = (id: number) => {
    setSelectedGuestIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddNewGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSavingGuest(true);
    try {
      const created = await usersApi.addGuest({
        name: guestName.trim(),
        gender: guestGender || null,
        dateOfBirth: guestDob || null,
      });
      setGuests((prev) => [...prev, created]);
      if (created.id) {
        setSelectedGuestIds((prev) => [...prev, created.id!]);
      }
      setGuestName('');
      setGuestGender('');
      setGuestDob('');
      setShowNewGuestForm(false);
      showToast('Guest saved and selected.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingGuest(false);
    }
  };

  const handleConfirmGuests = async () => {
    if (!bookingId) return;
    if (selectedGuestIds.length === 0) {
      showToast('Please select at least one guest.', 'error');
      return;
    }
    setSubmittingGuests(true);
    try {
      const updated = await bookingsApi.addGuests(bookingId, selectedGuestIds);
      setBooking(updated);
      showToast('Guests added! Ready for payment.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSubmittingGuests(false);
    }
  };

  const handlePayNow = async () => {
    if (!bookingId) return;
    setInitiatingPayment(true);
    try {
      const { sessionUrl } = await bookingsApi.initiatePayment(bookingId);
      window.location.href = sessionUrl;
    } catch (err) {
      showToast(extractApiError(err), 'error');
      setInitiatingPayment(false);
    }
  };

  if (loading && !booking) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 rounded-2xl bg-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-stone-200 bg-white p-8">
          <h1 className="font-display text-2xl font-semibold">Booking not found</h1>
          <Link
            to="/bookings"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to My Trips
          </Link>
        </div>
      </div>
    );
  }

  const isExpired =
    booking.bookingStatus === 'EXPIRED' ||
    (remainingSeconds === 0 &&
      ['RESERVED', 'GUESTS_ADDED', 'PAYMENTS_PENDING'].includes(booking.bookingStatus));

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide">
      <button
        onClick={() => navigate('/bookings')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A606D] hover:text-[#141619] mb-6 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        All My Trips
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-semibold text-[#141619]">
              Booking #{booking.id}
            </h1>
            <StatusBadge status={booking.bookingStatus} />
          </div>
          {(state.hotelName || state.roomType) && (
            <p className="mt-1 text-sm text-[#5A606D]">
              {state.hotelName} {state.roomType ? `· ${state.roomType}` : ''}
            </p>
          )}
        </div>

        {remainingSeconds !== null &&
          ['RESERVED', 'GUESTS_ADDED', 'PAYMENTS_PENDING'].includes(
            booking.bookingStatus
          ) && (
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
                isExpired
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <Clock className="h-4 w-4" />
              {isExpired ? (
                'Reservation Hold Expired'
              ) : (
                <>
                  Hold expires in{' '}
                  <span className="font-mono-code font-semibold">
                    {formatCountdown(remainingSeconds)}
                  </span>
                </>
              )}
            </div>
          )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Flow */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Guest Selection */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141619] text-xs font-semibold text-white">
                  1
                </span>
                <h2 className="font-display text-xl font-semibold text-[#141619]">
                  Assign Guests
                </h2>
              </div>
              {booking.bookingStatus === 'RESERVED' && (
                <button
                  type="button"
                  onClick={() => setShowNewGuestForm(!showNewGuestForm)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-[#141619] hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5 text-[#C2593F]" />
                  New Guest
                </button>
              )}
            </div>

            {showNewGuestForm && booking.bookingStatus === 'RESERVED' && (
              <form
                onSubmit={handleAddNewGuest}
                className="mb-5 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-3"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A606D]">
                  Create Guest Profile
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Full name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:border-[#C2593F] focus:outline-none"
                  />
                  <select
                    value={guestGender}
                    onChange={(e) => setGuestGender(e.target.value as Gender | '')}
                    className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:border-[#C2593F] focus:outline-none"
                  >
                    <option value="">Gender (optional)</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <input
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={guestDob}
                    onChange={(e) => setGuestDob(e.target.value)}
                    className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:border-[#C2593F] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewGuestForm(false)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#5A606D] hover:bg-stone-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingGuest}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#141619] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2a2e34] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {savingGuest ? 'Saving...' : 'Save Guest'}
                  </button>
                </div>
              </form>
            )}

            {booking.bookingStatus === 'RESERVED' ? (
              <>
                {guests.length === 0 ? (
                  <p className="text-sm text-[#5A606D] py-4">
                    You have no saved guests yet. Click <strong>New Guest</strong> above to
                    add a guest for this reservation.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {guests.map((g) => {
                      const checked = g.id ? selectedGuestIds.includes(g.id) : false;
                      return (
                        <label
                          key={g.id}
                          className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all ${
                            checked
                              ? 'border-[#C2593F] bg-[#C2593F]/5'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => g.id && toggleGuest(g.id)}
                              className="h-4 w-4 accent-[#C2593F]"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#141619]">{g.name}</p>
                              <p className="text-xs text-[#5A606D]">
                                {[g.gender, g.dateOfBirth ? formatDate(g.dateOfBirth) : null]
                                  .filter(Boolean)
                                  .join(' · ') || 'Guest profile'}
                              </p>
                            </div>
                          </div>
                          {checked && <Check className="h-4 w-4 text-[#C2593F]" />}
                        </label>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConfirmGuests}
                  disabled={submittingGuests || selectedGuestIds.length === 0 || isExpired}
                  className="mt-5 w-full rounded-xl bg-[#141619] py-3 text-sm font-semibold text-white hover:bg-[#2a2e34] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submittingGuests ? 'Attaching Guests...' : 'Confirm Guests & Continue'}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Guests attached to this booking
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {booking.guests.map((g) => (
                    <span
                      key={g.id || g.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-[#141619]"
                    >
                      <Users className="h-3 w-3 text-[#C2593F]" />
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Stripe Payment */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141619] text-xs font-semibold text-white">
                2
              </span>
              <h2 className="font-display text-xl font-semibold text-[#141619]">
                Payment via Stripe
              </h2>
            </div>

            {booking.bookingStatus === 'CONFIRMED' ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
                Payment captured! Your stay is confirmed.
              </div>
            ) : booking.bookingStatus === 'CANCELLED' ? (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
                This booking has been cancelled.
              </div>
            ) : (
              <>
                <p className="text-sm text-[#5A606D] mb-4">
                  You will be redirected to Stripe’s secure checkout to complete your{' '}
                  <strong className="text-[#141619]">{formatINR(booking.amount)}</strong>{' '}
                  payment.
                </p>
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={
                    initiatingPayment ||
                    booking.bookingStatus === 'RESERVED' ||
                    isExpired
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C2593F] py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#A8462E] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <CreditCard className="h-4 w-4" />
                  {initiatingPayment
                    ? 'Redirecting to Stripe...'
                    : `Pay ${formatINR(booking.amount)} with Stripe`}
                </button>
                {booking.bookingStatus === 'RESERVED' && (
                  <p className="mt-2 text-xs text-[#5A606D] text-center">
                    Complete Step 1 (Assign Guests) first to unlock payment.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#141619]">
              Reservation Summary
            </h3>
            <div className="space-y-3 border-t border-b border-stone-100 py-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5A606D] flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Check-in
                </span>
                <span className="font-semibold text-[#141619]">
                  {formatDate(booking.checkInDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A606D] flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Check-out
                </span>
                <span className="font-semibold text-[#141619]">
                  {formatDate(booking.checkOutDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A606D] flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  Rooms
                </span>
                <span className="font-semibold text-[#141619]">{booking.roomsCount}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#5A606D]">Total Amount</span>
              <span className="font-mono-code text-2xl font-semibold text-[#141619]">
                {formatINR(booking.amount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

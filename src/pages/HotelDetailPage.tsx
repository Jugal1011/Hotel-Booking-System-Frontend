import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  Check,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { hotelsApi } from '../api/hotels';
import { bookingsApi } from '../api/bookings';
import { extractApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  addDays,
  countStayDays,
  formatINR,
  getHotelPhoto,
  getRoomPhoto,
  toISODate,
} from '../lib/format';
import type { HotelInfoDto, RoomPriceResponseDto } from '../types/api';

export const HotelDetailPage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [startDate, setStartDate] = useState(
    searchParams.get('startDate') || toISODate(addDays(new Date(), 1))
  );
  const [endDate, setEndDate] = useState(
    searchParams.get('endDate') || toISODate(addDays(new Date(), 3))
  );
  const [roomsCount, setRoomsCount] = useState(
    Number(searchParams.get('roomsCount') || 1)
  );

  const [hotelInfo, setHotelInfo] = useState<HotelInfoDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reservingRoomId, setReservingRoomId] = useState<number | null>(null);

  const fetchInfo = useCallback(async () => {
    if (!hotelId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await hotelsApi.getInfo(hotelId, {
        startDate,
        endDate,
        roomsCount,
      });
      setHotelInfo(data);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [hotelId, startDate, endDate, roomsCount]);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);

  const handleUpdateCriteria = (e: React.FormEvent) => {
    e.preventDefault();
    if (endDate < startDate) {
      showToast('Check-out date must be on or after check-in date.', 'error');
      return;
    }
    setSearchParams({
      startDate,
      endDate,
      roomsCount: String(roomsCount),
    });
    fetchInfo();
  };

  const handleReserve = async (room: RoomPriceResponseDto) => {
    if (!hotelId) return;
    if (!isAuthenticated) {
      showToast('Please sign in to reserve a room.', 'info');
      navigate('/login', {
        state: {
          from: {
            pathname: `/hotels/${hotelId}`,
            search: `?startDate=${startDate}&endDate=${endDate}&roomsCount=${roomsCount}`,
          },
        },
      });
      return;
    }

    setReservingRoomId(room.id);
    try {
      const booking = await bookingsApi.init({
        hotelId: Number(hotelId),
        roomId: room.id,
        checkInDate: startDate,
        checkOutDate: endDate,
        roomsCount,
      });
      showToast('Room reserved for 10 minutes! Complete guest details next.', 'success');
      navigate(`/bookings/${booking.id}`, {
        state: {
          booking,
          hotelName: hotelInfo?.hotel.name,
          roomType: room.type,
        },
      });
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setReservingRoomId(null);
    }
  };

  const days = countStayDays(startDate, endDate);
  const todayStr = toISODate(new Date());

  if (loading && !hotelInfo) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 rounded bg-stone-200 animate-pulse mb-6" />
        <div className="h-96 rounded-3xl bg-stone-200 animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 rounded-2xl bg-stone-200 animate-pulse" />
          <div className="h-48 rounded-2xl bg-stone-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !hotelInfo) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  if (!hotelInfo) return null;
  const { hotel, rooms } = hotelInfo;
  const galleryPhotos =
    hotel.photos && hotel.photos.length > 0
      ? hotel.photos
      : [getHotelPhoto(null, 0), getHotelPhoto(null, 1), getHotelPhoto(null, 2)];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-slide">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A606D] hover:text-[#141619] transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all stays
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
            <MapPin className="h-3.5 w-3.5" />
            {hotel.city}
          </div>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#141619]">
            {hotel.name}
          </h1>
          {hotel.contactInfo?.address && (
            <p className="mt-1.5 text-sm text-[#5A606D]">{hotel.contactInfo.address}</p>
          )}
        </div>
      </div>

      {/* Photo Mosaic */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden mb-10">
        <div className="md:col-span-2 h-72 md:h-96 bg-stone-200 overflow-hidden">
          <img
            src={galleryPhotos[0]}
            alt={hotel.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="h-48 md:h-96 bg-stone-200 overflow-hidden">
          <img
            src={galleryPhotos[1] || getHotelPhoto(null, 1)}
            alt={`${hotel.name} view 2`}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="h-48 md:h-96 bg-stone-200 overflow-hidden">
          <img
            src={galleryPhotos[2] || getHotelPhoto(null, 2)}
            alt={`${hotel.name} view 3`}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Details & Rooms */}
        <div className="lg:col-span-8 space-y-10">
          {/* Amenities */}
          {hotel.amenities && hotel.amenities.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#141619]">
                Property Amenities
              </h2>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {hotel.amenities.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-[#141619]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Rooms */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#141619]">
                  Available Rooms
                </h2>
                <p className="text-sm text-[#5A606D]">
                  Rates reflect average nightly dynamic pricing for {days}{' '}
                  {days === 1 ? 'day' : 'days'}.
                </p>
              </div>
            </div>

            {rooms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <BedDouble className="mx-auto h-8 w-8 text-stone-400" />
                <h3 className="font-display mt-3 text-lg font-semibold text-[#141619]">
                  No rooms match these dates
                </h3>
                <p className="mt-1 text-sm text-[#5A606D]">
                  Try changing your check-in/check-out dates or requesting fewer rooms.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {rooms.map((room, index) => {
                  const estTotal = Math.round(room.price * days * roomsCount);
                  return (
                    <div
                      key={room.id}
                      className="flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs hover:border-stone-300 transition-all"
                    >
                      <div className="sm:w-56 h-48 sm:h-auto shrink-0 bg-stone-100">
                        <img
                          src={getRoomPhoto(room.photos, index)}
                          alt={room.type}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="font-display text-xl font-semibold text-[#141619]">
                              {room.type}
                            </h3>
                            <div className="text-right">
                              <span className="font-mono-code text-xl font-semibold text-[#141619]">
                                {formatINR(room.price)}
                              </span>
                              <span className="block text-[11px] text-[#5A606D]">
                                avg / night / room
                              </span>
                            </div>
                          </div>

                          {room.amenities && room.amenities.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {room.amenities.map((a) => (
                                <span
                                  key={a}
                                  className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-medium text-[#5A606D]"
                                >
                                  {a}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                          <div className="text-xs text-[#5A606D]">
                            Est. total ({roomsCount}{' '}
                            {roomsCount === 1 ? 'room' : 'rooms'} &times; {days}d):{' '}
                            <span className="font-mono-code font-semibold text-[#141619]">
                              {formatINR(estTotal)}
                            </span>
                          </div>
                          <button
                            onClick={() => handleReserve(room)}
                            disabled={reservingRoomId === room.id}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#A8462E] disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            {reservingRoomId === room.id ? 'Reserving...' : 'Reserve Room'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Sidebar: Date Picker + Contact Info */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleUpdateCriteria}
            className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C2593F]">
              <Sparkles className="h-3.5 w-3.5" />
              Check Availability
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Check-in Date
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2">
                <Calendar className="h-4 w-4 text-[#5A606D]" />
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => {
                    const next = e.target.value;
                    setStartDate(next);
                    if (endDate < next) setEndDate(next);
                  }}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Check-out Date
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2">
                <Calendar className="h-4 w-4 text-[#5A606D]" />
                <input
                  type="date"
                  min={startDate || todayStr}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Rooms
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2">
                <Users className="h-4 w-4 text-[#5A606D]" />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={roomsCount}
                  onChange={(e) =>
                    setRoomsCount(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#141619] py-2.5 text-sm font-semibold text-white hover:bg-[#2a2e34] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? 'Refreshing Rates...' : 'Update Dates & Rates'}
            </button>

            {hotel.contactInfo && (
              <div className="pt-4 border-t border-stone-100 space-y-2.5 text-xs text-[#5A606D]">
                <p className="font-semibold text-[#141619] uppercase tracking-wider text-[11px]">
                  Property Contact
                </p>
                {hotel.contactInfo.location && (
                  <p className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#C2593F] shrink-0 mt-0.5" />
                    {hotel.contactInfo.location}
                  </p>
                )}
                {hotel.contactInfo.phoneNumber && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#C2593F] shrink-0" />
                    {hotel.contactInfo.phoneNumber}
                  </p>
                )}
                {hotel.contactInfo.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#C2593F] shrink-0" />
                    {hotel.contactInfo.email}
                  </p>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

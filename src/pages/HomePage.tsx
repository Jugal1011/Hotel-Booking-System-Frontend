import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { hotelsApi } from '../api/hotels';
import { extractApiError } from '../api/client';
import {
  addDays,
  countStayDays,
  formatINR,
  getHotelPhoto,
  toISODate,
} from '../lib/format';
import type { HotelPriceResponseDto, PageResponse } from '../types/api';

const POPULAR_CITIES = ['Delhi', 'Mumbai', 'Bengaluru', 'Goa', 'Jaipur', 'Udaipur'];

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultStart = toISODate(addDays(new Date(), 1));
  const defaultEnd = toISODate(addDays(new Date(), 3));

  const [city, setCity] = useState(searchParams.get('city') || 'Delhi');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || defaultStart);
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || defaultEnd);
  const [roomsCount, setRoomsCount] = useState(
    Number(searchParams.get('roomsCount') || 1)
  );
  const [page, setPage] = useState(Number(searchParams.get('page') || 0));

  const [results, setResults] = useState<PageResponse<HotelPriceResponseDto> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = useCallback(
    async (
      targetCity: string,
      targetStart: string,
      targetEnd: string,
      targetRooms: number,
      targetPage: number
    ) => {
      if (!targetCity.trim()) {
        setError('Please enter a destination city to search.');
        return;
      }
      if (targetEnd < targetStart) {
        setError('Check-out date must be on or after check-in date.');
        return;
      }

      setLoading(true);
      setError(null);
      setHasSearched(true);

      try {
        const data = await hotelsApi.search({
          city: targetCity.trim(),
          startDate: targetStart,
          endDate: targetEnd,
          roomsCount: targetRooms,
          page: targetPage,
          size: 9,
        });
        setResults(data);
      } catch (err) {
        setError(extractApiError(err));
        setResults(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    runSearch(city, startDate, endDate, roomsCount, page);
    // Only run initial search on mount or URL param changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextPage = 0;
    setPage(nextPage);
    setSearchParams({
      city: city.trim(),
      startDate,
      endDate,
      roomsCount: String(roomsCount),
      page: String(nextPage),
    });
    runSearch(city, startDate, endDate, roomsCount, nextPage);
  };

  const handleCityQuickPick = (selectedCity: string) => {
    setCity(selectedCity);
    setPage(0);
    setSearchParams({
      city: selectedCity,
      startDate,
      endDate,
      roomsCount: String(roomsCount),
      page: '0',
    });
    runSearch(selectedCity, startDate, endDate, roomsCount, 0);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    setSearchParams({
      city: city.trim(),
      startDate,
      endDate,
      roomsCount: String(roomsCount),
      page: String(nextPage),
    });
    runSearch(city, startDate, endDate, roomsCount, nextPage);
    window.scrollTo({ top: 360, behavior: 'smooth' });
  };

  const days = countStayDays(startDate, endDate);
  const todayStr = toISODate(new Date());

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#141619] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#141619]/75 via-[#141619]/60 to-[#141619]" />

        <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-amber-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Real-time dynamic pricing &amp; instant reservations
            </div>
            <h1 className="font-display mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Thoughtfully curated stays for every journey.
            </h1>
            <p className="mt-4 max-w-xl text-base text-stone-300 sm:text-lg leading-relaxed">
              Discover boutique hotels and luxury resorts with transparent dynamic nightly
              rates, live room inventory, and seamless Stripe checkout.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-10 rounded-2xl border border-white/15 bg-white p-3 shadow-2xl text-[#141619]"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 items-end">
              {/* City */}
              <div className="lg:col-span-4 rounded-xl bg-stone-50 px-3.5 py-2.5 border border-stone-200/80 focus-within:border-[#C2593F] focus-within:bg-white transition-colors">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A606D]">
                  Destination City
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#C2593F] shrink-0" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Where are you heading?"
                    className="w-full bg-transparent text-sm font-semibold text-[#141619] placeholder:text-stone-400 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Check-in */}
              <div className="lg:col-span-3 rounded-xl bg-stone-50 px-3.5 py-2.5 border border-stone-200/80 focus-within:border-[#C2593F] focus-within:bg-white transition-colors">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A606D]">
                  Check-in
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#5A606D] shrink-0" />
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => {
                      const next = e.target.value;
                      setStartDate(next);
                      if (endDate < next) setEndDate(next);
                    }}
                    className="w-full bg-transparent text-sm font-semibold text-[#141619] focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Check-out */}
              <div className="lg:col-span-3 rounded-xl bg-stone-50 px-3.5 py-2.5 border border-stone-200/80 focus-within:border-[#C2593F] focus-within:bg-white transition-colors">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A606D]">
                  Check-out
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#5A606D] shrink-0" />
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-[#141619] focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Rooms + Submit */}
              <div className="lg:col-span-2 flex items-stretch gap-2">
                <div className="flex-1 rounded-xl bg-stone-50 px-3 py-2.5 border border-stone-200/80 focus-within:border-[#C2593F] focus-within:bg-white transition-colors">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A606D]">
                    Rooms
                  </label>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#5A606D] shrink-0" />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={roomsCount}
                      onChange={(e) =>
                        setRoomsCount(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full bg-transparent text-sm font-semibold text-[#141619] focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C2593F] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#A8462E] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline lg:hidden xl:inline">Search</span>
                </button>
              </div>
            </div>
          </form>

          {/* Popular City Quick-Picks */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-stone-400 mr-1">Popular cities:</span>
            {POPULAR_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCityQuickPick(c)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                  city.trim().toLowerCase() === c.toLowerCase()
                    ? 'bg-white text-[#141619] shadow-sm'
                    : 'bg-white/10 text-stone-200 hover:bg-white/20'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
              Available Stays
            </p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl font-semibold text-[#141619]">
              {city ? `Hotels in ${city}` : 'Search results'}
            </h2>
            <p className="mt-1 text-sm text-[#5A606D]">
              {days} {days === 1 ? 'day' : 'days'} &middot; {roomsCount}{' '}
              {roomsCount === 1 ? 'room' : 'rooms'}
              {results ? ` · ${results.totalElements} properties available` : ''}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <p className="font-semibold">Unable to fetch hotels</p>
            <p className="mt-1 text-rose-700">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white animate-pulse"
              >
                <div className="h-56 bg-stone-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-24 rounded bg-stone-200" />
                  <div className="h-6 w-3/4 rounded bg-stone-200" />
                  <div className="h-4 w-1/2 rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        ) : results && results.content.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {results.content.map((hotel, index) => (
                <Link
                  key={hotel.id}
                  to={`/hotels/${hotel.id}?startDate=${startDate}&endDate=${endDate}&roomsCount=${roomsCount}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs hover:shadow-xl hover:border-stone-300 transition-all duration-300 animate-fade-slide"
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <div className="relative h-56 overflow-hidden bg-stone-100">
                    <img
                      src={getHotelPhoto(hotel.photos, index)}
                      alt={hotel.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-[#141619] shadow-sm">
                      <MapPin className="h-3 w-3 text-[#C2593F]" />
                      {hotel.city}
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-xl bg-[#141619]/85 backdrop-blur-md px-3 py-1.5 text-white">
                      <span className="text-[10px] uppercase tracking-wider text-stone-300 block">
                        Avg / night
                      </span>
                      <span className="font-mono-code text-base font-semibold">
                        {formatINR(hotel.price)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#141619] group-hover:text-[#C2593F] transition-colors line-clamp-1">
                        {hotel.name}
                      </h3>
                      {hotel.contactInfo?.location && (
                        <p className="mt-1 text-xs text-[#5A606D] line-clamp-1">
                          {hotel.contactInfo.location}
                        </p>
                      )}

                      {hotel.amenities && hotel.amenities.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {hotel.amenities.slice(0, 4).map((amenity) => (
                            <span
                              key={amenity}
                              className="rounded-md bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-[#5A606D]"
                            >
                              {amenity}
                            </span>
                          ))}
                          {hotel.amenities.length > 4 && (
                            <span className="rounded-md bg-stone-100 px-2 py-1 text-[11px] font-medium text-[#5A606D]">
                              +{hotel.amenities.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs font-semibold text-[#141619]">
                      <span className="inline-flex items-center gap-1.5 text-[#5A606D]">
                        <BedDouble className="h-4 w-4 text-[#C2593F]" />
                        View available rooms
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#C2593F] group-hover:translate-x-1 transition-transform">
                        Inspect
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {results.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  disabled={results.first}
                  onClick={() => handlePageChange(page - 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-[#141619] hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="font-mono-code text-xs text-[#5A606D] px-2">
                  Page {results.number + 1} of {results.totalPages}
                </span>
                <button
                  disabled={results.last}
                  onClick={() => handlePageChange(page + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-[#141619] hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : hasSearched ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-12 text-center">
            <BuildingEmptyState city={city} />
          </div>
        ) : null}
      </section>
    </div>
  );
};

const BuildingEmptyState: React.FC<{ city: string }> = ({ city }) => (
  <div className="mx-auto max-w-md">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-[#C2593F]">
      <MapPin className="h-6 w-6" />
    </div>
    <h3 className="font-display mt-4 text-xl font-semibold text-[#141619]">
      No available hotels in {city}
    </h3>
    <p className="mt-2 text-sm text-[#5A606D]">
      Try adjusting your check-in dates, reducing room count, or picking another city. Only
      activated hotels with available inventory across your entire date range appear here.
    </p>
  </div>
);

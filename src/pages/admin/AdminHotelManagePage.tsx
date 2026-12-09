import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  Calendar,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  Power,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { adminApi } from '../../api/admin';
import { extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import {
  addDays,
  formatDate,
  formatINR,
  getRoomPhoto,
  toISODate,
} from '../../lib/format';
import type {
  BookingDto,
  HotelDto,
  HotelReportDto,
  InventoryDto,
  RoomDto,
} from '../../types/api';

type AdminTab = 'reports' | 'rooms' | 'inventory' | 'bookings';

interface RoomFormState {
  type: string;
  basePrice: string;
  totalCount: string;
  capacity: string;
  amenitiesText: string;
  photosText: string;
}

const EMPTY_ROOM_FORM: RoomFormState = {
  type: '',
  basePrice: '3500',
  totalCount: '5',
  capacity: '2',
  amenitiesText: 'King Bed, AC, Smart TV, Minibar',
  photosText: '',
};

export const AdminHotelManagePage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const { showToast } = useToast();

  const [hotel, setHotel] = useState<HotelDto | null>(null);
  const [rooms, setRooms] = useState<RoomDto[]>([]);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [report, setReport] = useState<HotelReportDto | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);

  // Report date range
  const [reportStart, setReportStart] = useState(
    toISODate(addDays(new Date(), -30))
  );
  const [reportEnd, setReportEnd] = useState(toISODate(new Date()));
  const [loadingReport, setLoadingReport] = useState(false);

  // Room modal
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomDto | null>(null);
  const [roomForm, setRoomForm] = useState<RoomFormState>(EMPTY_ROOM_FORM);
  const [savingRoom, setSavingRoom] = useState(false);

  // Inventory tab
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [inventory, setInventory] = useState<InventoryDto[]>([]);
  const [loadingInv, setLoadingInv] = useState(false);
  const [invStart, setInvStart] = useState(toISODate(new Date()));
  const [invEnd, setInvEnd] = useState(toISODate(addDays(new Date(), 7)));
  const [invSurge, setInvSurge] = useState('1.2');
  const [invClosed, setInvClosed] = useState(false);
  const [updatingInv, setUpdatingInv] = useState(false);

  const loadBaseData = useCallback(async () => {
    if (!hotelId) return;
    setLoading(true);
    try {
      const [h, r, b, rep] = await Promise.all([
        adminApi.getHotelById(hotelId),
        adminApi.getRoomsInHotel(hotelId),
        adminApi.getHotelBookings(hotelId),
        adminApi.getHotelReport(hotelId, reportStart, reportEnd),
      ]);
      setHotel(h);
      setRooms(r);
      setBookings([...b].sort((a, b2) => b2.id - a.id));
      setReport(rep);
      if (r.length > 0 && !selectedRoomId) {
        setSelectedRoomId(r[0].id ?? null);
      }
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [hotelId, reportStart, reportEnd, selectedRoomId, showToast]);

  useEffect(() => {
    loadBaseData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelId]);

  const fetchReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId) return;
    setLoadingReport(true);
    try {
      const rep = await adminApi.getHotelReport(hotelId, reportStart, reportEnd);
      setReport(rep);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoadingReport(false);
    }
  };

  const loadInventory = useCallback(
    async (roomId: number) => {
      setLoadingInv(true);
      try {
        const list = await adminApi.getInventoryByRoom(roomId);
        setInventory(list);
      } catch (err) {
        showToast(extractApiError(err), 'error');
      } finally {
        setLoadingInv(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (activeTab === 'inventory' && selectedRoomId) {
      loadInventory(selectedRoomId);
    }
  }, [activeTab, selectedRoomId, loadInventory]);

  const handleActivateHotel = async () => {
    if (!hotelId) return;
    setActivating(true);
    try {
      await adminApi.activateHotel(hotelId);
      showToast('Hotel activated & 1-year room inventory initialized!', 'success');
      loadBaseData();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setActivating(false);
    }
  };

  const openCreateRoom = () => {
    setEditingRoom(null);
    setRoomForm(EMPTY_ROOM_FORM);
    setRoomModalOpen(true);
  };

  const openEditRoom = (room: RoomDto) => {
    setEditingRoom(room);
    setRoomForm({
      type: room.type,
      basePrice: String(room.basePrice),
      totalCount: String(room.totalCount),
      capacity: String(room.capacity),
      amenitiesText: (room.amenities || []).join(', '),
      photosText: (room.photos || []).join('\n'),
    });
    setRoomModalOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId) return;
    setSavingRoom(true);
    const payload: RoomDto = {
      type: roomForm.type.trim(),
      basePrice: Number(roomForm.basePrice),
      totalCount: Number(roomForm.totalCount),
      capacity: Number(roomForm.capacity),
      amenities: roomForm.amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      photos: roomForm.photosText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingRoom?.id) {
        await adminApi.updateRoom(hotelId, editingRoom.id, payload);
        showToast('Room updated.', 'success');
      } else {
        await adminApi.createRoom(hotelId, payload);
        showToast('Room created.', 'success');
      }
      setRoomModalOpen(false);
      const updatedRooms = await adminApi.getRoomsInHotel(hotelId);
      setRooms(updatedRooms);
      if (!selectedRoomId && updatedRooms[0]?.id) {
        setSelectedRoomId(updatedRooms[0].id);
      }
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = async (roomId: number) => {
    if (!hotelId) return;
    try {
      await adminApi.deleteRoom(hotelId, roomId);
      showToast('Room deleted.', 'info');
      const next = rooms.filter((r) => r.id !== roomId);
      setRooms(next);
      if (selectedRoomId === roomId) {
        setSelectedRoomId(next[0]?.id ?? null);
      }
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleUpdateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId) return;
    setUpdatingInv(true);
    try {
      await adminApi.updateInventory(selectedRoomId, {
        startDate: invStart,
        endDate: invEnd,
        surgeFactor: Number(invSurge),
        closed: invClosed,
      });
      showToast('Inventory updated for selected date range.', 'success');
      loadInventory(selectedRoomId);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setUpdatingInv(false);
    }
  };

  if (loading && !hotel) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-48 rounded-2xl bg-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!hotel) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-slide">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A606D] hover:text-[#141619] mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        All Properties
      </Link>

      {/* Property Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141619]">
              {hotel.name}
            </h1>
            {hotel.active ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Live &amp; Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-semibold text-amber-800">
                Inactive Draft
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#5A606D]">
            {hotel.city}
            {hotel.contactInfo?.address ? ` · ${hotel.contactInfo.address}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hotel.active && (
            <button
              onClick={handleActivateHotel}
              disabled={activating}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              <Power className="h-4 w-4" />
              {activating ? 'Activating...' : 'Activate & Initialize Inventory'}
            </button>
          )}
          <button
            onClick={openCreateRoom}
            className="inline-flex items-center gap-2 rounded-xl bg-[#141619] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2a2e34] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Room
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-4 mb-8">
        {(
          [
            { key: 'reports', label: 'Analytics & Reports', icon: BarChart3 },
            { key: 'rooms', label: `Rooms (${rooms.length})`, icon: BedDouble },
            { key: 'inventory', label: 'Inventory & Pricing', icon: Layers },
            { key: 'bookings', label: `Bookings (${bookings.length})`, icon: ClipboardList },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-[#141619] text-white'
                  : 'bg-white border border-stone-200 text-[#5A606D] hover:text-[#141619]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <form
            onSubmit={fetchReport}
            className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-wrap items-end gap-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={reportStart}
                onChange={(e) => setReportStart(e.target.value)}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                End Date
              </label>
              <input
                type="date"
                value={reportEnd}
                onChange={(e) => setReportEnd(e.target.value)}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loadingReport}
              className="rounded-xl bg-[#C2593F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 cursor-pointer"
            >
              {loadingReport ? 'Calculating...' : 'Generate Report'}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between text-[#5A606D]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Confirmed Bookings
                </span>
                <ClipboardList className="h-5 w-5 text-[#C2593F]" />
              </div>
              <p className="font-mono-code mt-3 text-3xl font-semibold text-[#141619]">
                {report?.bookingCount ?? 0}
              </p>
              <p className="mt-1 text-xs text-[#5A606D]">
                {formatDate(reportStart)} – {formatDate(reportEnd)}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between text-[#5A606D]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Total Revenue
                </span>
                <IndianRupee className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="font-mono-code mt-3 text-3xl font-semibold text-[#141619]">
                {formatINR(report?.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-[#5A606D]">From confirmed stays</p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between text-[#5A606D]">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Average Booking Value
                </span>
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <p className="font-mono-code mt-3 text-3xl font-semibold text-[#141619]">
                {formatINR(report?.avgRevenue)}
              </p>
              <p className="mt-1 text-xs text-[#5A606D]">Mean confirmed spend</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROOMS */}
      {activeTab === 'rooms' && (
        <div>
          {rooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <BedDouble className="mx-auto h-9 w-9 text-[#C2593F]" />
              <h3 className="font-display mt-3 text-xl font-semibold">
                No room categories yet
              </h3>
              <p className="mt-1 text-sm text-[#5A606D]">
                Create rooms before activating your hotel so 1-year inventory is
                generated.
              </p>
              <button
                onClick={openCreateRoom}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Room
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, idx) => (
                <div
                  key={room.id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="h-40 bg-stone-100">
                      <img
                        src={getRoomPhoto(room.photos, idx)}
                        alt={room.type}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#141619]">
                          {room.type}
                        </h3>
                        <span className="font-mono-code text-base font-semibold text-[#C2593F]">
                          {formatINR(room.basePrice)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5A606D]">
                        {room.totalCount} total units · Capacity {room.capacity} guests
                      </p>
                      {room.amenities && room.amenities.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {room.amenities.slice(0, 4).map((a) => (
                            <span
                              key={a}
                              className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-[#5A606D]"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3">
                    <button
                      onClick={() => {
                        setSelectedRoomId(room.id ?? null);
                        setActiveTab('inventory');
                      }}
                      className="text-xs font-semibold text-[#C2593F] hover:underline cursor-pointer"
                    >
                      Manage Inventory &rarr;
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditRoom(room)}
                        className="rounded-lg p-1.5 text-[#5A606D] hover:bg-stone-100 cursor-pointer"
                        title="Edit Room"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => room.id && handleDeleteRoom(room.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="Delete Room"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INVENTORY & PRICING */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {rooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-[#5A606D]">
              Add a room first to manage inventory.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Bulk Update Form */}
                <form
                  onSubmit={handleUpdateInventory}
                  className="lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-6 space-y-4 h-fit"
                >
                  <h3 className="font-display text-lg font-semibold text-[#141619]">
                    Update Inventory &amp; Surge
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                      Select Room
                    </label>
                    <select
                      value={selectedRoomId ?? ''}
                      onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.type} (Base: {formatINR(r.basePrice)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={invStart}
                        onChange={(e) => setInvStart(e.target.value)}
                        required
                        className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        min={invStart}
                        value={invEnd}
                        onChange={(e) => setInvEnd(e.target.value)}
                        required
                        className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                      Surge Multiplier (e.g. 1.0 = normal, 1.5 = +50%)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      value={invSurge}
                      onChange={(e) => setInvSurge(e.target.value)}
                      required
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-sm font-medium text-[#141619] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invClosed}
                      onChange={(e) => setInvClosed(e.target.checked)}
                      className="h-4 w-4 accent-[#C2593F]"
                    />
                    Close room for these dates (stop bookings)
                  </label>

                  <button
                    type="submit"
                    disabled={updatingInv || !selectedRoomId}
                    className="w-full rounded-xl bg-[#C2593F] py-2.5 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 cursor-pointer"
                  >
                    {updatingInv ? 'Updating...' : 'Apply Range Update'}
                  </button>
                </form>

                {/* Inventory Table */}
                <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-white overflow-hidden">
                  <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
                    <h3 className="font-display text-lg font-semibold text-[#141619]">
                      Daily Inventory Schedule
                    </h3>
                    <span className="font-mono-code text-xs text-[#5A606D]">
                      Showing {Math.min(inventory.length, 45)} of {inventory.length} days
                    </span>
                  </div>

                  {loadingInv ? (
                    <div className="p-8 text-center text-sm text-[#5A606D]">
                      Loading inventory...
                    </div>
                  ) : inventory.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#5A606D]">
                      No inventory rows found. Activate the hotel to generate 1-year
                      inventory.
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-h-[520px]">
                      <table className="w-full text-left text-sm">
                        <thead className="sticky top-0 bg-stone-50 text-[11px] font-semibold uppercase tracking-wider text-[#5A606D] border-b border-stone-200">
                          <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Booked</th>
                            <th className="px-4 py-3">Reserved</th>
                            <th className="px-4 py-3">Total</th>
                            <th className="px-4 py-3">Surge</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {inventory.slice(0, 45).map((row) => (
                            <tr key={row.id} className="hover:bg-stone-50/70">
                              <td className="px-4 py-2.5 font-medium text-[#141619] whitespace-nowrap">
                                {formatDate(row.date)}
                              </td>
                              <td className="px-4 py-2.5 font-mono-code">{row.bookedCount}</td>
                              <td className="px-4 py-2.5 font-mono-code">{row.reservedCount}</td>
                              <td className="px-4 py-2.5 font-mono-code">{row.totalCount}</td>
                              <td className="px-4 py-2.5 font-mono-code">
                                {row.surgeFactor}x
                              </td>
                              <td className="px-4 py-2.5 font-mono-code font-semibold">
                                {formatINR(row.price)}
                              </td>
                              <td className="px-4 py-2.5">
                                {row.closed ? (
                                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                    Closed
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                    Open
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 4: HOTEL BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
          {bookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5A606D]">
              No bookings recorded for this hotel yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-[11px] font-semibold uppercase tracking-wider text-[#5A606D] border-b border-stone-200">
                  <tr>
                    <th className="px-5 py-3.5">Booking ID</th>
                    <th className="px-5 py-3.5">Dates</th>
                    <th className="px-5 py-3.5">Rooms</th>
                    <th className="px-5 py-3.5">Guests</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3.5 font-mono-code font-semibold text-[#141619]">
                        #{b.id}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#C2593F]" />
                          {formatDate(b.checkInDate)} &rarr; {formatDate(b.checkOutDate)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono-code">{b.roomsCount}</td>
                      <td className="px-5 py-3.5 text-xs text-[#5A606D]">
                        {b.guests?.length
                          ? b.guests.map((g) => g.name).join(', ')
                          : '—'}
                      </td>
                      <td className="px-5 py-3.5 font-mono-code font-semibold text-[#141619]">
                        {formatINR(b.amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={b.bookingStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Room Create / Edit Modal */}
      <Modal
        open={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
        title={editingRoom ? `Edit ${editingRoom.type}` : 'Add New Room'}
      >
        <form onSubmit={handleSaveRoom} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Room Category / Type *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={roomForm.type}
              onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}
              placeholder="Deluxe King Suite"
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Base Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={roomForm.basePrice}
                onChange={(e) => setRoomForm({ ...roomForm, basePrice: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Total Units *
              </label>
              <input
                type="number"
                min="1"
                required
                value={roomForm.totalCount}
                onChange={(e) => setRoomForm({ ...roomForm, totalCount: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Capacity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={roomForm.capacity}
                onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Amenities (comma separated)
            </label>
            <input
              type="text"
              value={roomForm.amenitiesText}
              onChange={(e) =>
                setRoomForm({ ...roomForm, amenitiesText: e.target.value })
              }
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Photo URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={roomForm.photosText}
              onChange={(e) => setRoomForm({ ...roomForm, photosText: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRoomModalOpen(false)}
              className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingRoom}
              className="rounded-xl bg-[#C2593F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 cursor-pointer"
            >
              {savingRoom ? 'Saving...' : editingRoom ? 'Update Room' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

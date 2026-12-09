import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../../api/admin';
import { extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/Modal';
import { getHotelPhoto } from '../../lib/format';
import type { HotelDto } from '../../types/api';

interface HotelFormState {
  name: string;
  city: string;
  photosText: string;
  amenitiesText: string;
  address: string;
  location: string;
  phoneNumber: string;
  email: string;
}

const EMPTY_FORM: HotelFormState = {
  name: '',
  city: '',
  photosText: '',
  amenitiesText: 'WiFi, Pool, Breakfast, Parking',
  address: '',
  location: '',
  phoneNumber: '',
  email: '',
};

export const AdminHotelsPage: React.FC = () => {
  const { showToast } = useToast();
  const [hotels, setHotels] = useState<HotelDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<HotelDto | null>(null);
  const [form, setForm] = useState<HotelFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [activatingId, setActivatingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HotelDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadHotels = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAllHotels();
      setHotels(data);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const openCreateModal = () => {
    setEditingHotel(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (hotel: HotelDto) => {
    setEditingHotel(hotel);
    setForm({
      name: hotel.name || '',
      city: hotel.city || '',
      photosText: (hotel.photos || []).join('\n'),
      amenitiesText: (hotel.amenities || []).join(', '),
      address: hotel.contactInfo?.address || '',
      location: hotel.contactInfo?.location || '',
      phoneNumber: hotel.contactInfo?.phoneNumber || '',
      email: hotel.contactInfo?.email || '',
    });
    setModalOpen(true);
  };

  const handleSaveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const photos = form.photosText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const amenities = form.amenitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: HotelDto = {
      name: form.name.trim(),
      city: form.city.trim(),
      photos,
      amenities,
      contactInfo: {
        address: form.address.trim() || undefined,
        location: form.location.trim() || undefined,
        phoneNumber: form.phoneNumber.trim() || undefined,
        email: form.email.trim() || undefined,
      },
    };

    try {
      if (editingHotel?.id) {
        await adminApi.updateHotel(editingHotel.id, payload);
        showToast('Hotel updated successfully.', 'success');
      } else {
        await adminApi.createHotel(payload);
        showToast('Hotel created! Add rooms and activate it to go live.', 'success');
      }
      setModalOpen(false);
      loadHotels();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async (hotelId: number) => {
    setActivatingId(hotelId);
    try {
      await adminApi.activateHotel(hotelId);
      showToast('Hotel activated and 1-year room inventory initialized!', 'success');
      loadHotels();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setActivatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await adminApi.deleteHotel(deleteTarget.id);
      showToast('Hotel deleted.', 'info');
      setDeleteTarget(null);
      loadHotels();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
            Hotel Manager Portal
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#141619]">
            My Properties
          </h1>
          <p className="mt-1 text-sm text-[#5A606D]">
            Create hotels, configure rooms, manage dynamic inventory pricing, and view
            revenue reports.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2593F] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#A8462E] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Hotel
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 rounded-2xl border border-stone-200 bg-white animate-pulse"
            />
          ))}
        </div>
      ) : hotels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Building2 className="mx-auto h-10 w-10 text-[#C2593F]" />
          <h2 className="font-display mt-4 text-xl font-semibold text-[#141619]">
            No properties yet
          </h2>
          <p className="mt-1 text-sm text-[#5A606D]">
            Add your first hotel property, add room categories, and activate it to
            publish inventory.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create First Hotel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((hotel, idx) => (
            <div
              key={hotel.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs hover:shadow-md transition-all"
            >
              <div className="relative h-44 bg-stone-100">
                <img
                  src={getHotelPhoto(hotel.photos, idx)}
                  alt={hotel.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  {hotel.active ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                      Draft / Inactive
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#C2593F]">
                    <MapPin className="h-3.5 w-3.5" />
                    {hotel.city}
                  </div>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#141619] line-clamp-1">
                    {hotel.name}
                  </h3>
                  {hotel.contactInfo?.address && (
                    <p className="mt-1 text-xs text-[#5A606D] line-clamp-1">
                      {hotel.contactInfo.address}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(hotel)}
                      className="rounded-lg p-2 text-[#5A606D] hover:bg-stone-100 hover:text-[#141619] cursor-pointer"
                      title="Edit Hotel"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    {!hotel.active && hotel.id && (
                      <button
                        onClick={() => handleActivate(hotel.id!)}
                        disabled={activatingId === hotel.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        title="Activate Hotel & Initialize Inventory"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {activatingId === hotel.id ? 'Activating...' : 'Activate'}
                      </button>
                    )}
                    <button
                      onClick={() => setDeleteTarget(hotel)}
                      className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      title="Delete Hotel"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <Link
                    to={`/admin/hotels/${hotel.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#141619] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2a2e34]"
                  >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHotel ? `Edit ${editingHotel.name}` : 'Create New Hotel'}
        subtitle="Configure property details, amenities, and contact information."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveHotel} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Hotel Name *
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="The Taj Residency"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                City *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Delhi"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Amenities (comma separated)
            </label>
            <input
              type="text"
              value={form.amenitiesText}
              onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
              placeholder="WiFi, Pool, Spa, Breakfast"
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Photo URLs (one per line or comma separated)
            </label>
            <textarea
              rows={2}
              value={form.photosText}
              onChange={(e) => setForm({ ...form, photosText: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-[#C2593F] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Address
              </label>
              <input
                type="text"
                maxLength={255}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="12 Connaught Place"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Neighborhood / Location
              </label>
              <input
                type="text"
                maxLength={255}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Central District"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                maxLength={30}
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Contact Email
              </label>
              <input
                type="email"
                maxLength={254}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="concierge@hotel.com"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-[#141619]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#C2593F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : editingHotel ? 'Update Hotel' : 'Create Hotel'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Hotel"
        subtitle={deleteTarget?.name}
      >
        <p className="text-sm text-[#5A606D]">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? All
          associated rooms and inventory records will be permanently removed.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete Property'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

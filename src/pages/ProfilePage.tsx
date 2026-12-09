import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UserCheck, Users } from 'lucide-react';
import { usersApi } from '../api/users';
import { extractApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { formatDate } from '../lib/format';
import type { Gender, GuestDto } from '../types/api';

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  // Profile form
  const [name, setName] = useState(user?.name || '');
  const [gender, setGender] = useState<Gender | ''>(user?.gender || '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Guests CRUD
  const [guests, setGuests] = useState<GuestDto[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(true);
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestDto | null>(null);
  const [gName, setGName] = useState('');
  const [gGender, setGGender] = useState<Gender | ''>('');
  const [gDob, setGDob] = useState('');
  const [savingGuest, setSavingGuest] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setGender(user.gender || '');
      setDateOfBirth(user.dateOfBirth || '');
    }
  }, [user]);

  const loadGuests = useCallback(async () => {
    setLoadingGuests(true);
    try {
      const data = await usersApi.getGuests();
      setGuests(data);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoadingGuests(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name is required.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await usersApi.updateProfile({
        name: name.trim(),
        gender: gender || null,
        dateOfBirth: dateOfBirth || null,
      });
      await refreshProfile();
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddGuest = () => {
    setEditingGuest(null);
    setGName('');
    setGGender('');
    setGDob('');
    setGuestModalOpen(true);
  };

  const openEditGuest = (guest: GuestDto) => {
    setEditingGuest(guest);
    setGName(guest.name);
    setGGender(guest.gender || '');
    setGDob(guest.dateOfBirth || '');
    setGuestModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGuest(true);
    try {
      const payload: GuestDto = {
        name: gName.trim(),
        gender: gGender || null,
        dateOfBirth: gDob || null,
      };
      if (editingGuest?.id) {
        await usersApi.updateGuest(editingGuest.id, payload);
        showToast('Guest updated.', 'success');
      } else {
        await usersApi.addGuest(payload);
        showToast('Guest added.', 'success');
      }
      setGuestModalOpen(false);
      loadGuests();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingGuest(false);
    }
  };

  const handleDeleteGuest = async (guestId: number) => {
    try {
      await usersApi.deleteGuest(guestId);
      setGuests((prev) => prev.filter((g) => g.id !== guestId));
      showToast('Guest removed.', 'info');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const todayMax = new Date().toISOString().split('T')[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
          Account Settings
        </p>
        <h1 className="font-display mt-1 text-3xl sm:text-4xl font-semibold text-[#141619]">
          Profile &amp; Saved Guests
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleProfileSave}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2.5 border-b border-stone-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141619] text-white">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#141619]">
                  Personal Information
                </h2>
                <p className="text-xs text-[#5A606D]">{user?.email}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={100}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender | '')}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:bg-white focus:outline-none"
              >
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                max={todayMax}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-[#141619] py-3 text-sm font-semibold text-white hover:bg-[#2a2e34] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingProfile ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Saved Guests List */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C2593F]/10 text-[#C2593F]">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#141619]">
                    Travel Companions &amp; Guests
                  </h2>
                  <p className="text-xs text-[#5A606D]">
                    Saved guests can be attached to bookings in one click.
                  </p>
                </div>
              </div>
              <button
                onClick={openAddGuest}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A8462E] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Guest
              </button>
            </div>

            {loadingGuests ? (
              <div className="space-y-3">
                <div className="h-16 rounded-xl bg-stone-100 animate-pulse" />
                <div className="h-16 rounded-xl bg-stone-100 animate-pulse" />
              </div>
            ) : guests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-200 p-8 text-center">
                <p className="text-sm text-[#5A606D]">
                  No guests added yet. Add yourself or companions to speed up checkout.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {guests.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3.5 hover:border-stone-300 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#141619]">{g.name}</p>
                      <p className="text-xs text-[#5A606D] mt-0.5">
                        {[
                          g.gender ? g.gender : null,
                          g.dateOfBirth ? `DOB: ${formatDate(g.dateOfBirth)}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'No additional details'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditGuest(g)}
                        className="rounded-lg p-2 text-[#5A606D] hover:bg-stone-100 hover:text-[#141619] cursor-pointer"
                        aria-label="Edit guest"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => g.id && handleDeleteGuest(g.id)}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        aria-label="Delete guest"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Guest Modal */}
      <Modal
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        title={editingGuest ? 'Edit Guest' : 'Add New Guest'}
      >
        <form onSubmit={handleSaveGuest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Guest Full Name
            </label>
            <input
              type="text"
              value={gName}
              onChange={(e) => setGName(e.target.value)}
              required
              maxLength={100}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
              placeholder="e.g. Aarav Sharma"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Gender
            </label>
            <select
              value={gGender}
              onChange={(e) => setGGender(e.target.value as Gender | '')}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A606D] mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              max={todayMax}
              value={gDob}
              onChange={(e) => setGDob(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-[#C2593F] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGuestModalOpen(false)}
              className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-[#141619]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingGuest}
              className="rounded-xl bg-[#C2593F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 cursor-pointer"
            >
              {savingGuest ? 'Saving...' : 'Save Guest'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

import { apiClient, unwrap } from './client';
import type {
  ApiResponse,
  BookingDto,
  GuestDto,
  ProfileUpdateRequestDto,
  UserDto,
} from '../types/api';

export const usersApi = {
  getProfile: async (): Promise<UserDto> => {
    const res = await apiClient.get<ApiResponse<UserDto>>('/users/profile');
    return unwrap(res);
  },

  updateProfile: async (payload: ProfileUpdateRequestDto): Promise<void> => {
    await apiClient.patch('/users/profile', payload);
  },

  getMyBookings: async (): Promise<BookingDto[]> => {
    const res = await apiClient.get<ApiResponse<BookingDto[]>>('/users/myBookings');
    return unwrap(res);
  },

  getGuests: async (): Promise<GuestDto[]> => {
    const res = await apiClient.get<ApiResponse<GuestDto[]>>('/users/guests');
    return unwrap(res);
  },

  addGuest: async (payload: GuestDto): Promise<GuestDto> => {
    const res = await apiClient.post<ApiResponse<GuestDto>>('/users/guests', payload);
    return unwrap(res);
  },

  updateGuest: async (guestId: number, payload: GuestDto): Promise<void> => {
    await apiClient.put(`/users/guests/${guestId}`, payload);
  },

  deleteGuest: async (guestId: number): Promise<void> => {
    await apiClient.delete(`/users/guests/${guestId}`);
  },
};

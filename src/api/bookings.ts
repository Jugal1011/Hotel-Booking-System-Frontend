import { apiClient, unwrap } from './client';
import type {
  ApiResponse,
  BookingDto,
  BookingPaymentInitResponseDto,
  BookingRequest,
  BookingStatusResponseDto,
} from '../types/api';

export const bookingsApi = {
  init: async (payload: BookingRequest): Promise<BookingDto> => {
    const res = await apiClient.post<ApiResponse<BookingDto>>('/bookings/init', payload);
    return unwrap(res);
  },

  addGuests: async (bookingId: number | string, guestIds: number[]): Promise<BookingDto> => {
    const res = await apiClient.post<ApiResponse<BookingDto>>(
      `/bookings/${bookingId}/addGuests`,
      guestIds
    );
    return unwrap(res);
  },

  initiatePayment: async (
    bookingId: number | string
  ): Promise<BookingPaymentInitResponseDto> => {
    const res = await apiClient.post<ApiResponse<BookingPaymentInitResponseDto>>(
      `/bookings/${bookingId}/payments`
    );
    return unwrap(res);
  },

  cancel: async (bookingId: number | string): Promise<void> => {
    await apiClient.post(`/bookings/${bookingId}/cancel`);
  },

  getStatus: async (bookingId: number | string): Promise<BookingStatusResponseDto> => {
    const res = await apiClient.get<ApiResponse<BookingStatusResponseDto>>(
      `/bookings/${bookingId}/status`
    );
    return unwrap(res);
  },
};

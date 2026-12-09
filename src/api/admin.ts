import { apiClient, unwrap } from './client';
import type {
  ApiResponse,
  BookingDto,
  HotelDto,
  HotelReportDto,
  InventoryDto,
  RoomDto,
  UpdateInventoryRequestDto,
} from '../types/api';

export const adminApi = {
  // Hotels
  getAllHotels: async (): Promise<HotelDto[]> => {
    const res = await apiClient.get<ApiResponse<HotelDto[]>>('/admin/hotels');
    return unwrap(res);
  },

  getHotelById: async (hotelId: number | string): Promise<HotelDto> => {
    const res = await apiClient.get<ApiResponse<HotelDto>>(`/admin/hotels/${hotelId}`);
    return unwrap(res);
  },

  createHotel: async (payload: HotelDto): Promise<HotelDto> => {
    const res = await apiClient.post<ApiResponse<HotelDto>>('/admin/hotels', payload);
    return unwrap(res);
  },

  updateHotel: async (hotelId: number | string, payload: HotelDto): Promise<HotelDto> => {
    const res = await apiClient.put<ApiResponse<HotelDto>>(
      `/admin/hotels/${hotelId}`,
      payload
    );
    return unwrap(res);
  },

  deleteHotel: async (hotelId: number | string): Promise<void> => {
    await apiClient.delete(`/admin/hotels/${hotelId}`);
  },

  activateHotel: async (hotelId: number | string): Promise<void> => {
    await apiClient.patch(`/admin/hotels/${hotelId}/activate`);
  },

  // Hotel Bookings & Reports
  getHotelBookings: async (hotelId: number | string): Promise<BookingDto[]> => {
    const res = await apiClient.get<ApiResponse<BookingDto[]>>(
      `/admin/hotels/${hotelId}/bookings`
    );
    return unwrap(res);
  },

  getHotelReport: async (
    hotelId: number | string,
    startDate?: string,
    endDate?: string
  ): Promise<HotelReportDto> => {
    const res = await apiClient.get<ApiResponse<HotelReportDto>>(
      `/admin/hotels/${hotelId}/reports`,
      { params: { startDate, endDate } }
    );
    return unwrap(res);
  },

  // Rooms
  getRoomsInHotel: async (hotelId: number | string): Promise<RoomDto[]> => {
    const res = await apiClient.get<ApiResponse<RoomDto[]>>(
      `/admin/hotels/${hotelId}/rooms`
    );
    return unwrap(res);
  },

  createRoom: async (hotelId: number | string, payload: RoomDto): Promise<RoomDto> => {
    const res = await apiClient.post<ApiResponse<RoomDto>>(
      `/admin/hotels/${hotelId}/rooms`,
      payload
    );
    return unwrap(res);
  },

  updateRoom: async (
    hotelId: number | string,
    roomId: number | string,
    payload: RoomDto
  ): Promise<RoomDto> => {
    const res = await apiClient.put<ApiResponse<RoomDto>>(
      `/admin/hotels/${hotelId}/rooms/${roomId}`,
      payload
    );
    return unwrap(res);
  },

  deleteRoom: async (hotelId: number | string, roomId: number | string): Promise<void> => {
    await apiClient.delete(`/admin/hotels/${hotelId}/rooms/${roomId}`);
  },

  // Inventory
  getInventoryByRoom: async (roomId: number | string): Promise<InventoryDto[]> => {
    const res = await apiClient.get<ApiResponse<InventoryDto[]>>(
      `/admin/inventory/rooms/${roomId}`
    );
    return unwrap(res);
  },

  updateInventory: async (
    roomId: number | string,
    payload: UpdateInventoryRequestDto
  ): Promise<void> => {
    await apiClient.patch(`/admin/inventory/rooms/${roomId}`, payload);
  },
};

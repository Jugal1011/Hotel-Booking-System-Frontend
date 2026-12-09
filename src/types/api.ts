export interface ApiError {
  status: string;
  message: string;
  subErrors?: string[];
}

export interface ApiResponse<T> {
  timeStamp: string;
  data: T;
  error: ApiError | null;
}

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type BookingStatus =
  | 'RESERVED'
  | 'GUESTS_ADDED'
  | 'PAYMENTS_PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'EXPIRED';

export type Role = 'GUEST' | 'HOTEL_MANAGER';

export interface UserDto {
  id: number;
  email: string;
  name: string;
  gender: Gender | null;
  dateOfBirth: string | null;
}

export interface SignUpRequestDto {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  accessToken: string;
}

export interface ProfileUpdateRequestDto {
  name: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
}

export interface GuestDto {
  id?: number;
  name: string;
  gender?: Gender | null;
  dateOfBirth?: string | null;
}

export interface HotelContactInfo {
  address?: string;
  phoneNumber?: string;
  email?: string;
  location?: string;
}

export interface HotelDto {
  id?: number;
  name: string;
  city: string;
  photos?: string[] | null;
  amenities?: string[] | null;
  contactInfo?: HotelContactInfo | null;
  active?: boolean;
}

export interface HotelSearchRequest {
  city: string;
  startDate: string;
  endDate: string;
  roomsCount: number;
  page: number;
  size: number;
}

export interface HotelPriceResponseDto {
  id: number;
  name: string;
  city: string;
  photos: string[] | null;
  amenities: string[] | null;
  contactInfo: HotelContactInfo | null;
  price: number;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty?: boolean;
}

export interface HotelInfoRequestDto {
  startDate: string;
  endDate: string;
  roomsCount: number;
}

export interface RoomPriceResponseDto {
  id: number;
  type: string;
  photos: string[] | null;
  amenities: string[] | null;
  price: number;
}

export interface HotelInfoDto {
  hotel: HotelDto;
  rooms: RoomPriceResponseDto[];
}

export interface RoomDto {
  id?: number;
  type: string;
  basePrice: number;
  photos?: string[] | null;
  amenities?: string[] | null;
  totalCount: number;
  capacity: number;
}

export interface BookingRequest {
  hotelId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  roomsCount: number;
}

export interface BookingDto {
  id: number;
  roomsCount: number;
  checkInDate: string;
  checkOutDate: string;
  createdAt: string;
  updatedAt: string;
  bookingStatus: BookingStatus;
  guests: GuestDto[];
  amount: number;
}

export interface BookingPaymentInitResponseDto {
  sessionUrl: string;
}

export interface BookingStatusResponseDto {
  bookingStatus: BookingStatus;
}

export interface HotelReportDto {
  bookingCount: number;
  totalRevenue: number;
  avgRevenue: number;
}

export interface InventoryDto {
  id: number;
  date: string;
  bookedCount: number;
  reservedCount: number;
  totalCount: number;
  surgeFactor: number;
  price: number;
  closed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateInventoryRequestDto {
  startDate: string;
  endDate: string;
  surgeFactor: number;
  closed: boolean;
}

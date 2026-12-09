import { apiClient, unwrap } from './client';
import type {
  ApiResponse,
  HotelInfoDto,
  HotelInfoRequestDto,
  HotelPriceResponseDto,
  HotelSearchRequest,
  PageResponse,
} from '../types/api';

export const hotelsApi = {
  search: async (
    payload: HotelSearchRequest
  ): Promise<PageResponse<HotelPriceResponseDto>> => {
    const res = await apiClient.post<ApiResponse<PageResponse<HotelPriceResponseDto>>>(
      '/hotels/search',
      payload
    );
    return unwrap(res);
  },

  getInfo: async (
    hotelId: number | string,
    payload: HotelInfoRequestDto
  ): Promise<HotelInfoDto> => {
    const res = await apiClient.post<ApiResponse<HotelInfoDto>>(
      `/hotels/${hotelId}/info`,
      payload
    );
    return unwrap(res);
  },
};

import { apiClient, unwrap } from './client';
import type {
  ApiResponse,
  LoginRequestDto,
  LoginResponseDto,
  SignUpRequestDto,
  UserDto,
} from '../types/api';

export const authApi = {
  signup: async (payload: SignUpRequestDto): Promise<UserDto> => {
    const res = await apiClient.post<ApiResponse<UserDto>>('/auth/signup', payload);
    return unwrap(res);
  },

  login: async (payload: LoginRequestDto): Promise<LoginResponseDto> => {
    const res = await apiClient.post<ApiResponse<LoginResponseDto>>('/auth/login', payload);
    return unwrap(res);
  },

  refresh: async (): Promise<LoginResponseDto> => {
    const res = await apiClient.post<ApiResponse<LoginResponseDto>>('/auth/refresh');
    return unwrap(res);
  },
};

import { AxiosResponse } from 'axios';
import { api } from '../../lib/axiosInstance';
import { RegisterPayload, AuthResponse, User, MeResponse,LoginPayload, UpdatePasswordPayload, UpdatePasswordResponse, DetailUpdate, SuccessResponse } from './type';
/**
 * Хэрэглэгчийг шинээр бүртгэх
 * Endpoint: POST /api/v1/users/register
 */
export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  try {
    const response = await api.post('/users/register', payload);
    return response.data as AuthResponse;
  } catch (error: any) {
    throw new Error(error.response?.data?.error?.message || 'Бүртгүүлэх үед алдаа гарлаа.');
  }
}

/**
 * Нэвтэрсэн хэрэглэгчийн мэдээллийг татах
 * Endpoint: GET /api/v1/users/me
 */
export async function getMe(): Promise<User> {
  try {
    const response = await api.get('/users/me');
    // Backend хариу: { success: true, data: User } тул data-г буцаана.
    return response.data.data as User;
  } catch (error: any) {
    throw new Error(error.response?.data?.error?.message || 'Хэрэглэгчийн мэдээллийг татаж чадсангүй.');
  }
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  try {
    const response = await api.post('/users/login', payload);
    return response.data as AuthResponse;
  } catch (error: any) {
    throw new Error(error.response?.data?.error?.message || 'Нэвтрэх үед алдаа гарлаа.');
  }
}

export const updatePassword = async (payload: UpdatePasswordPayload): Promise<UpdatePasswordResponse> => {
    // Axios response-д токен буцаж ирж байгаа тул response.data-г буцаана.
    const response: AxiosResponse<UpdatePasswordResponse> = await api.put('/users/updatepassword', payload);
    return response.data;
};

export const updateInfo = async (payload: DetailUpdate): Promise<SuccessResponse> => {
    // Axios response-д токен буцаж ирж байгаа тул response.data-г буцаана.
    const response: AxiosResponse<SuccessResponse> = await api.put('/users', payload);
    return response.data;
};
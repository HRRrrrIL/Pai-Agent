import http, { unwrap } from './request';
import type { ApiResult, LoginResponse } from '../types/api';

export async function login(username: string, password: string): Promise<LoginResponse> {
  const { data } = await http.post<ApiResult<LoginResponse>>('/auth/login', { username, password });
  return unwrap(data);
}

export async function getCurrentUser() {
  const { data } = await http.get<ApiResult<{ username: string }>>('/auth/current');
  return unwrap(data);
}

export async function logout(refreshToken?: string) {
  await http.post('/auth/logout', { refreshToken });
}

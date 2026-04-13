import { create } from 'zustand';
import { login as loginApi, logout as logoutApi } from '../api/auth';

const TOKEN_KEY = 'paiagent_token';
const REFRESH_KEY = 'paiagent_refresh_token';
const USERNAME_KEY = 'paiagent_username';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  username: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem(TOKEN_KEY),
  refreshToken: localStorage.getItem(REFRESH_KEY),
  username: localStorage.getItem(USERNAME_KEY),
  login: async (username, password) => {
    const result = await loginApi(username, password);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(REFRESH_KEY, result.refreshToken);
    localStorage.setItem(USERNAME_KEY, result.user.username);
    set({ token: result.token, refreshToken: result.refreshToken, username: result.user.username });
  },
  logout: async () => {
    const { refreshToken } = get();
    await logoutApi(refreshToken || undefined);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USERNAME_KEY);
    set({ token: null, refreshToken: null, username: null });
  },
}));

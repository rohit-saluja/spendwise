import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { api } from "../services/api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  loadToken: async () => {
    try {
      const token = await SecureStore.getItemAsync("auth_token");
      if (token) {
        api.setToken(token);
        const { user } = await api.getMe();
        set({ user, token, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      await SecureStore.deleteItemAsync("auth_token");
      api.setToken(null);
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    const { user, token } = await api.login(email, password);
    await SecureStore.setItemAsync("auth_token", token);
    api.setToken(token);
    set({ user, token, isAuthenticated: true });
  },

  signup: async (email, password, name) => {
    const { user, token } = await api.signup(email, password, name);
    await SecureStore.setItemAsync("auth_token", token);
    api.setToken(token);
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("auth_token");
    api.setToken(null);
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

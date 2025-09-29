// src/store/authStore.js
import { create } from "zustand";

const LS_KEY = "mock_session_user";

function loadUser() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    // ignore JSON parse error
    return null;
  }
}

export const useAuthStore = create((set) => ({
  user: loadUser(),

  setUser: (user) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(user));
    } catch {
      // ignore storage error
    }
    set({ user });
  },

  clearUser: () => {
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      // ignore storage error
    }
    set({ user: null });
  },
}));
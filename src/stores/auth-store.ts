import { create } from 'zustand';
import type { UserRole } from '@/lib/types';

const STORAGE = {
  token: 'cv.token',
  role: 'cv.role',
  username: 'cv.username',
  scoutId: 'cv.scoutId'
} as const;

function safeGet(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeRemove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  username: string;
  token: string;
  scoutId: string;
  login: (role: UserRole, username: string, token?: string, scoutId?: string) => void;
  logout: () => void;
}

const initialToken = safeGet(STORAGE.token) ?? '';
const initialRole = (safeGet(STORAGE.role) as UserRole | null) ?? null;
const initialUsername = safeGet(STORAGE.username) ?? '';
const initialScoutId = safeGet(STORAGE.scoutId) ?? '';

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: Boolean(initialToken),
  role: initialRole,
  username: initialUsername,
  token: initialToken,
  scoutId: initialScoutId,
  login: (role, username, token = '', scoutId = '') => {
    if (token) safeSet(STORAGE.token, token);
    safeSet(STORAGE.role, role);
    safeSet(STORAGE.username, username);
    if (scoutId) safeSet(STORAGE.scoutId, scoutId);
    set({ isAuthenticated: true, role, username, token, scoutId });
  },
  logout: () => {
    safeRemove(STORAGE.token);
    safeRemove(STORAGE.role);
    safeRemove(STORAGE.username);
    safeRemove(STORAGE.scoutId);
    set({ isAuthenticated: false, role: null, username: '', token: '', scoutId: '' });
  },
}));

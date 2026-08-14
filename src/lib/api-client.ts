import type { UserRole } from '@/lib/types';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

const TOKEN_KEY = 'cv.token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export type LoginResponse = {
  token: string;
  role: UserRole;
  username: string;
  scoutId?: string;
};

function hasMessage(payload: unknown): payload is { message: string } {
  if (typeof payload !== 'object' || payload === null) return false;
  const maybe = payload as Record<string, unknown>;
  return typeof maybe.message === 'string';
}

function buildApiUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `/api${clean}`;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = buildApiUrl(path);
  const token = getAuthToken();

  const headers = new Headers(init.headers);
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json().catch(() => undefined) : await res.text().catch(() => undefined);

  if (!res.ok) {
    const message = hasMessage(payload) ? payload.message : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload);
  }

  return payload as T;
}

export function login(username: string, password: string) {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function getMe() {
  return apiFetch<{ role: UserRole; username: string; scoutId?: string }>('/auth/me');
}

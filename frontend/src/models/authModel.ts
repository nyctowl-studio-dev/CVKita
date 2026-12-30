export interface MeResponse {
  id: number;
  email: string;
  role: 'applicant' | 'company' | 'admin' | 'engine' | null;
  slug: string | null;
  emailVerified: boolean;
}

export interface ApiError {
  status: number;
  message: string;
}

const API_BASE = '/api/v1';

/**
 * Validasi parameter `next` agar hanya path internal.
 * Harus diawali `/`, bukan `//`, dan tanpa backslash.
 */
export function sanitizeNextPath(raw: string | null | undefined, fallback = '/dashboard'): string {
  if (!raw) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) {
    return fallback;
  }
  return raw;
}

async function requestJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : 'Terjadi kesalahan. Silakan coba lagi.';
    const error: ApiError = { status: res.status, message: errMsg };
    throw error;
  }

  return payload as T;
}

export function fetchMe(): Promise<MeResponse> {
  return requestJSON<MeResponse>('/me', { method: 'GET' });
}

export function loginWithPassword(email: string, password: string): Promise<MeResponse> {
  return requestJSON<MeResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerWithPassword(email: string, password: string): Promise<MeResponse> {
  return requestJSON<MeResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutSession(): Promise<void> {
  return requestJSON<void>('/auth/logout', { method: 'POST' });
}

export function requestPasswordReset(email: string): Promise<{ message: string }> {
  return requestJSON<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function confirmPasswordReset(token: string, password: string): Promise<{ message: string }> {
  return requestJSON<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export function requestEmailVerification(email: string): Promise<{ message: string }> {
  return requestJSON<{ message: string }>('/auth/verify-email/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function confirmEmailVerification(token: string): Promise<{ message: string }> {
  return requestJSON<{ message: string }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export const GOOGLE_AUTH_URL = `${API_BASE}/auth/google`;

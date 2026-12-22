import { apiClient } from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface AdminSession {
  email: string;
  tenantSlug: string;
  tenantName: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  tenantName: string;
  tenantSlug: string;
}

export function register(dto: RegisterDto) {
  return apiClient<{ success: boolean }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function login(dto: LoginDto) {
  return apiClient<{ success: boolean }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function getMe(cookie?: string) {
  return apiClient<AdminSession>('/auth/me', {
    headers: cookie ? { Cookie: cookie } : undefined,
    cache: 'no-store',
  });
}


export function logout() {
  return apiClient<void>('/auth/logout', { method: 'POST' });
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

/** Cambia la contraseña y cierra las demás sesiones. Esta sigue abierta. */
export function changePassword(dto: ChangePasswordDto) {
  return apiClient<void>('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

/** Cierra la sesión en todos los dispositivos donde esté abierta. */
export function logoutAll() {
  return apiClient<void>('/auth/logout-all', { method: 'POST' });
}

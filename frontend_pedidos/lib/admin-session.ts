import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getMe, type AdminSession } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';

/**
 * Sesión del panel, para Server Components. Solo manda a iniciar sesión si el
 * backend la rechaza: si no responde, el error llega a `error.tsx`.
 */
export async function requireAdminSession(): Promise<{ session: AdminSession; cookie: string }> {
  const cookie = (await cookies()).toString();
  try {
    return { session: await getMe(cookie), cookie };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect('/admin/login');
    throw error;
  }
}

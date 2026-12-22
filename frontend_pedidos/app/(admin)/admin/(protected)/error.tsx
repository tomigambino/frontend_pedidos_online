'use client';

import { AdminError } from '@/components/admin/AdminError';

// Si falla una pantalla, el menú y el aviso de pedidos nuevos siguen andando.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <AdminError retry={retry} />;
}

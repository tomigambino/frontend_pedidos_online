'use client';

import { AdminError } from '@/components/admin/AdminError';

// Atrapa lo que falla en el layout del panel, como la consulta de la sesión.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <AdminError retry={retry} />;
}

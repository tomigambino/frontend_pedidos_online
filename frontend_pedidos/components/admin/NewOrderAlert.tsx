'use client';

import Link from 'next/link';
import { useAdminSession } from '@/components/admin/AdminSessionProvider';
import { useNewOrderAlert } from '@/hooks/useNewOrderAlert';

/** Vigila los pedidos nuevos y muestra una franja solo si hace falta hacer algo. */
export function NewOrderAlert() {
  const { tenantSlug } = useAdminSession();
  const { soundEnabled, permission, connection, activate } = useNewOrderAlert(tenantSlug);

  if (connection === 'signed-out') {
    return (
      <Strip icon="notifications_off" tone="bg-red-600 text-white">
        <p>Tu sesión se cerró y no te llegan los pedidos nuevos.</p>
        <Link href="/admin/login" className={buttonClass}>
          Iniciar sesión
        </Link>
      </Strip>
    );
  }

  if (connection === 'offline') {
    return (
      <Strip icon="wifi_off" tone="bg-red-600 text-white">
        <p>No hay conexión: los pedidos nuevos no se están actualizando. Seguimos intentando.</p>
      </Strip>
    );
  }

  if (soundEnabled === false || permission === 'default') {
    return (
      <Strip icon="notifications_active" tone="bg-amber-100 text-amber-900">
        <p>Activá los avisos para que suene cuando entra un pedido.</p>
        <button type="button" onClick={activate} className={buttonClass}>
          Activar
        </button>
      </Strip>
    );
  }

  return null;
}

const buttonClass =
  'shrink-0 h-9 px-4 inline-flex items-center rounded-lg bg-white text-foreground font-semibold shadow-sm active:scale-95 transition-all';

function Strip({
  icon,
  tone,
  children,
}: {
  icon: string;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" className={`flex items-center justify-center gap-3 px-4 py-2 text-sm ${tone}`}>
      <span className="material-symbols-outlined text-xl" aria-hidden="true">
        {icon}
      </span>
      {children}
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NEW_ORDERS_EVENT } from '@/hooks/useNewOrderAlert';

/** Vuelve a pedir los datos de la pantalla al servidor cuando entra un pedido. */
export function RefreshOnNewOrders() {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => router.refresh();
    window.addEventListener(NEW_ORDERS_EVENT, refresh);
    return () => window.removeEventListener(NEW_ORDERS_EVENT, refresh);
  }, [router]);

  return null;
}

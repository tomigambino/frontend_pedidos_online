'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api/client';
import { getOrdersFiltered, type OrderResponseDto } from '@/lib/api/orders';
import { DELIVERY_LABELS } from '@/lib/order-labels';
import { enableAlertSound, playAlertSound } from '@/lib/utils/alert-sound';
import { startBackgroundInterval } from '@/lib/utils/background-interval';
import { formatPrice } from '@/lib/utils/format';
import { findNewOrders, keepPending } from '@/lib/utils/new-orders';
import { formatOrderCode } from '@/lib/utils/order-code';

const CHECK_INTERVAL_MS = 15_000;
const FAILURES_TO_WARN = 3;

/** Se emite en window cuando entra un pedido, para que la lista se actualice. */
export const NEW_ORDERS_EVENT = 'pedidos:nuevos';

export type AlertConnection = 'ok' | 'offline' | 'signed-out';

function readAlertedIds(key: string): string[] | null {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return Array.isArray(ids) ? ids : null;
  } catch {
    return null;
  }
}

function canNotify(): boolean {
  return 'Notification' in window && Notification.permission === 'granted';
}

/**
 * Avisa los pedidos nuevos en cualquier pantalla del panel, también con la
 * pestaña en segundo plano. El sonido se repite hasta que alguien toca la página o
 * la notificación, o hasta que el pedido se atiende desde otro lado.
 */
export function useNewOrderAlert(tenantSlug: string) {
  const router = useRouter();
  // Pedidos por los que está sonando.
  const unattended = useRef<string[]>([]);
  const channel = useRef<BroadcastChannel | null>(null);
  // null hasta leer el navegador, para no mostrar el aviso de más al cargar.
  const [soundEnabled, setSoundEnabled] = useState<boolean | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const [connection, setConnection] = useState<AlertConnection>('ok');

  /** Corta el sonido en todas las pestañas del navegador. */
  const attend = useCallback(() => {
    unattended.current = [];
    channel.current?.postMessage('atendido');
  }, []);

  useEffect(() => {
    const current = new BroadcastChannel(`avisos_${tenantSlug}`);
    current.onmessage = () => {
      unattended.current = [];
    };
    channel.current = current;
    return () => {
      channel.current = null;
      current.close();
    };
  }, [tenantSlug]);

  const notify = useCallback(
    (order: OrderResponseDto) => {
      if (!canNotify()) return;
      try {
        const notification = new Notification(`Pedido nuevo ${formatOrderCode(order)}`, {
          body: `${order.customer.name} · ${DELIVERY_LABELS[order.deliveryType]} · ${formatPrice(order.total)}`,
          tag: order.id,
          icon: '/logo.webp',
        });
        notification.onclick = () => {
          attend();
          window.focus();
          router.push('/admin/pedidos');
          notification.close();
        };
      } catch {
        // Chrome en Android no permite este tipo de notificación: queda el sonido.
      }
    },
    [router, attend],
  );

  useEffect(() => {
    const storageKey = `alerted_orders_${tenantSlug}`;
    let stopped = false;
    let lastStarted = 0;
    let lastApplied = 0;
    let failures = 0;

    async function check() {
      const turn = ++lastStarted;
      try {
        const { data: pending } = await getOrdersFiltered(tenantSlug, {
          status: 'PENDIENTE',
          limit: 100,
        });
        // Una respuesta vieja que llega tarde no pisa a una más nueva.
        if (stopped || turn < lastApplied) return;
        lastApplied = turn;
        failures = 0;
        setConnection('ok');

        const fresh = findNewOrders(pending, readAlertedIds(storageKey));
        localStorage.setItem(storageKey, JSON.stringify(pending.map((o) => o.id)));
        unattended.current = keepPending(
          [...unattended.current, ...fresh.map((o) => o.id)],
          pending,
        );
        if (fresh.length > 0) {
          fresh.forEach(notify);
          window.dispatchEvent(new Event(NEW_ORDERS_EVENT));
        }
      } catch (error) {
        if (stopped) return;
        failures += 1;
        if (error instanceof ApiError && error.status === 401) setConnection('signed-out');
        else if (failures >= FAILURES_TO_WARN) setConnection('offline');
      }
      if (unattended.current.length > 0) playAlertSound();
    }

    void check();
    const stop = startBackgroundInterval(check, CHECK_INTERVAL_MS);
    return () => {
      stopped = true;
      stop();
    };
  }, [tenantSlug, notify]);

  useEffect(() => {
    let stopped = false;
    async function handleInteraction() {
      attend();
      const enabled = await enableAlertSound();
      if (!stopped) setSoundEnabled(enabled);
    }

    // Algunos navegadores ya lo permiten al entrar, por el uso anterior del sitio.
    // Si no, resume() queda en espera: pasado un momento se pide tocar la página.
    void enableAlertSound().then((enabled) => {
      if (!stopped) setSoundEnabled(enabled);
    });
    const timeout = setTimeout(() => {
      setSoundEnabled((prev) => prev ?? false);
      setPermission('Notification' in window ? Notification.permission : 'denied');
    }, 500);

    window.addEventListener('pointerdown', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    return () => {
      stopped = true;
      clearTimeout(timeout);
      window.removeEventListener('pointerdown', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [attend]);

  async function activate() {
    setSoundEnabled(await enableAlertSound());
    playAlertSound();
    if ('Notification' in window && Notification.permission === 'default') {
      const answer = await Notification.requestPermission();
      // Si cerró la pregunta sin contestar no se insiste hasta la próxima carga.
      setPermission(answer === 'default' ? 'denied' : answer);
    }
  }

  return { soundEnabled, permission, connection, activate };
}

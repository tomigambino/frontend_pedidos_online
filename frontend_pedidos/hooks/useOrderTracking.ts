'use client';

import { useEffect, useState } from 'react';
import { getOrderByTracking, orderStreamUrl, type OrderStatus } from '@/lib/api/orders';
import { TERMINAL_STATES } from '@/lib/order-labels';

export interface TrackingState {
  status: OrderStatus;
  estimatedReadyAt: string | null;
}

const FIRST_RETRY_MS = 2_000;
const MAX_RETRY_MS = 30_000;
// El servidor manda una señal cada 25 segundos: sin nada en 60, la conexión murió.
const SILENCE_LIMIT_MS = 60_000;

/**
 * Estado del pedido en vivo. Si la conexión se corta (celular bloqueado, cambio de
 * red, servidor reiniciado) vuelve a intentar cada vez más espaciado, y enseguida
 * cuando la página vuelve a verse o vuelve internet.
 */
export function useOrderTracking(
  slug: string,
  trackingUuid: string,
  initial: TrackingState,
): TrackingState & { reconnecting: boolean } {
  const [state, setState] = useState(initial);
  const [reconnecting, setReconnecting] = useState(false);
  const isTerminal = TERMINAL_STATES.includes(state.status);

  useEffect(() => {
    if (isTerminal) return;

    let source: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let silenceTimer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let stopped = false;

    function disconnect() {
      source?.close();
      source = null;
      clearTimeout(retryTimer);
      clearTimeout(silenceTimer);
    }

    function handleAlive() {
      attempts = 0;
      setReconnecting(false);
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(scheduleRetry, SILENCE_LIMIT_MS);
    }

    function scheduleRetry() {
      disconnect();
      setReconnecting(true);
      const wait = Math.min(FIRST_RETRY_MS * 2 ** attempts, MAX_RETRY_MS);
      attempts += 1;
      retryTimer = setTimeout(connect, wait);
      // Mientras tanto se pide el estado una vez, por si solo falla el canal en vivo.
      getOrderByTracking(slug, trackingUuid)
        .then(({ status, estimatedReadyAt }) => {
          if (!stopped) setState({ status, estimatedReadyAt });
        })
        .catch(() => {});
    }

    function connect() {
      disconnect();
      source = new EventSource(orderStreamUrl(slug, trackingUuid));
      silenceTimer = setTimeout(scheduleRetry, SILENCE_LIMIT_MS);
      source.onopen = handleAlive;
      source.onmessage = (event) => {
        handleAlive();
        setState(JSON.parse(event.data) as TrackingState);
      };
      source.addEventListener('ping', handleAlive);
      source.onerror = scheduleRetry;
    }

    function reconnectNow() {
      if (document.visibilityState === 'visible') connect();
    }

    connect();
    document.addEventListener('visibilitychange', reconnectNow);
    window.addEventListener('online', reconnectNow);
    return () => {
      stopped = true;
      disconnect();
      document.removeEventListener('visibilitychange', reconnectNow);
      window.removeEventListener('online', reconnectNow);
    };
  }, [slug, trackingUuid, isTerminal]);

  return { ...state, reconnecting: reconnecting && !isTerminal };
}

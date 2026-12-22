import type { OrderResponseDto } from '@/lib/api/orders';

/**
 * Pedidos pendientes que todavía no se avisaron. Los que cargó el propio local no
 * cuentan. Con `alertedIds` en null (primera vez en el dispositivo) no hay nada
 * nuevo: los que ya estaban son el punto de partida.
 */
export function findNewOrders<T extends Pick<OrderResponseDto, 'id' | 'origin'>>(
  pending: T[],
  alertedIds: string[] | null,
): T[] {
  if (alertedIds === null) return [];
  const alerted = new Set(alertedIds);
  return pending.filter((order) => order.origin === 'WEB' && !alerted.has(order.id));
}

/** De los pedidos por los que está sonando, los que siguen sin atender. */
export function keepPending(ids: string[], pending: Pick<OrderResponseDto, 'id'>[]): string[] {
  const pendingIds = new Set(pending.map((order) => order.id));
  return ids.filter((id) => pendingIds.has(id));
}

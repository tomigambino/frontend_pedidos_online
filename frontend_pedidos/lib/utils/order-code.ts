import type { OrderResponseDto } from '@/lib/api/orders';

/**
 * Número visible del pedido, con #. Los pedidos anteriores a la numeración no
 * tienen número: se muestran con el código corto de seguimiento, igual que en el
 * mensaje de WhatsApp que arma el backend.
 */
export function formatOrderCode(
  order: Pick<OrderResponseDto, 'orderNumber' | 'trackingUuid'>,
): string {
  return `#${order.orderNumber ?? order.trackingUuid.slice(0, 8).toUpperCase()}`;
}

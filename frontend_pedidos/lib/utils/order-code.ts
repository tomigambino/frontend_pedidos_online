import type { OrderResponseDto } from '@/lib/api/orders';

/** Número visible del pedido, con #. */
export function formatOrderCode(
  order: Pick<OrderResponseDto, 'orderNumber'>,
): string {
  return `#${order.orderNumber}`;
}

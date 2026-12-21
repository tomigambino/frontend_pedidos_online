import type { OrderResponseDto } from '@/lib/api/orders';
import { formatPrice } from '@/lib/utils/format';

export interface TotalLine {
  label: string;
  value: string;
}

/**
 * Desglose del total: subtotal, envío, recargos y descuentos. Vacío cuando el
 * total son solo los productos. Los importes vienen calculados del backend.
 */
export function getTotalLines(
  order: Pick<OrderResponseDto, 'subtotal' | 'adjustments' | 'delivery'>,
): TotalLine[] {
  const lines: TotalLine[] = [];
  if (order.delivery) {
    const { deliveryFee } = order.delivery;
    lines.push({
      label: 'Envío',
      value: deliveryFee === null ? 'A coordinar' : formatPrice(deliveryFee),
    });
  }
  for (const { reason, amount } of order.adjustments) {
    lines.push({
      label: reason,
      value: amount < 0 ? `-${formatPrice(-amount)}` : formatPrice(amount),
    });
  }
  if (lines.length === 0) return [];
  return [{ label: 'Subtotal', value: formatPrice(order.subtotal) }, ...lines];
}

import type { OrderResponseDto } from '@/lib/api/orders';

/** Deja solo los dígitos: "20.000" y "$ 20000" son el mismo importe. */
export function parseCashAmount(input: string): number | null {
  const digits = input.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Error del importe, o null si está bien o quedó vacío (es opcional). */
export function getCashError(amount: number | null, total: number): string | null {
  if (amount === null || amount >= total) return null;
  return 'El importe es menor al total del pedido';
}

/** Pedido en efectivo sin cobrar en el que el cliente no dijo con cuánto paga. */
export function isCashAmountMissing(
  order: Pick<OrderResponseDto, 'paymentMethod' | 'paidAt' | 'cashAmount'>,
): boolean {
  return order.paymentMethod === 'EFECTIVO' && order.paidAt === null && order.cashAmount === null;
}

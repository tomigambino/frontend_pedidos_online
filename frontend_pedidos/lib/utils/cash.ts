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

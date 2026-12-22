import { describe, expect, it } from 'vitest';
import { getCashError, parseCashAmount, isCashAmountMissing } from './cash';

describe('con cuánto paga', () => {
  it('lee el importe con o sin puntos', () => {
    expect(parseCashAmount('20.000')).toBe(20000);
    expect(parseCashAmount('$ 20000')).toBe(20000);
    expect(parseCashAmount('')).toBeNull();
  });

  it('solo rechaza un importe menor al total', () => {
    expect(getCashError(null, 1500)).toBeNull();
    expect(getCashError(1500, 1500)).toBeNull();
    expect(getCashError(1000, 1500)).not.toBeNull();
  });
});

describe('isCashAmountMissing', () => {
  const order = { paymentMethod: 'EFECTIVO', paidAt: null, cashAmount: null } as const;

  it('avisa solo en efectivo, sin cobrar y sin importe', () => {
    expect(isCashAmountMissing(order)).toBe(true);
    expect(isCashAmountMissing({ ...order, cashAmount: 10000 })).toBe(false);
    expect(isCashAmountMissing({ ...order, paidAt: '2026-12-21T23:00:00Z' })).toBe(false);
    expect(isCashAmountMissing({ ...order, paymentMethod: 'TRANSFERENCIA' })).toBe(false);
  });
});

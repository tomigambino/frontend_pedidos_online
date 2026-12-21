import { describe, expect, it } from 'vitest';
import { getCashError, parseCashAmount } from './cash';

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

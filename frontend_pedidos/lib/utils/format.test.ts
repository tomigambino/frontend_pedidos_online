import { describe, expect, it } from 'vitest';
import { formatClock, formatDateTime, formatPrice } from './format';

describe('formatos', () => {
  it('escribe precios con punto de miles', () => {
    expect(formatPrice(12500)).toBe('$12.500');
  });

  it('muestra la hora argentina aunque el dispositivo use otra', () => {
    expect(formatClock('2026-10-23T02:30:00Z')).toBe('23:30');
    expect(formatDateTime('2026-10-23T02:30:00Z')).toBe('22 Oct, 23:30');
  });
});

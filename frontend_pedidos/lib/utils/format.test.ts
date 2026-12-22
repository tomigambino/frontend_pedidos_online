import { describe, expect, it } from 'vitest';
import { formatClock, formatDateTime, formatPrice, formatElapsed } from './format';

describe('formatos', () => {
  it('escribe precios con punto de miles', () => {
    expect(formatPrice(12500)).toBe('$12.500');
  });

  it('muestra la hora argentina aunque el dispositivo use otra', () => {
    expect(formatClock('2026-10-23T02:30:00Z')).toBe('23:30');
    expect(formatDateTime('2026-10-23T02:30:00Z')).toBe('22 Oct, 23:30');
  });
});

describe('formatElapsed', () => {
  const now = new Date('2026-12-22T01:00:00Z');

  it.each([
    ['2026-12-22T00:59:40Z', 'recién', '21:59'],
    ['2026-12-22T01:00:05Z', 'recién', '22:00'],
    ['2026-12-22T00:48:00Z', 'hace 12 min', '21:48'],
    ['2026-12-22T00:00:00Z', 'hace 1 h', '21:00'],
    ['2026-12-21T23:40:00Z', 'hace 1 h 20 min', '20:40'],
    ['2026-12-21T01:00:00Z', 'hace 1 día', '20 Dic, 22:00'],
    ['2026-12-19T00:00:00Z', 'hace 3 días', '18 Dic, 21:00'],
  ])('%s → %s', (date, elapsed, at) => {
    expect(formatElapsed(date, now)).toEqual({ elapsed, at });
  });
});

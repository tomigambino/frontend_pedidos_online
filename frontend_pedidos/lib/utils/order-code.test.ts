import { describe, expect, it } from 'vitest';
import { formatOrderCode } from './order-code';

describe('formatOrderCode', () => {
  it('muestra el número del pedido', () => {
    expect(formatOrderCode({ orderNumber: 101 })).toBe('#101');
  });
});

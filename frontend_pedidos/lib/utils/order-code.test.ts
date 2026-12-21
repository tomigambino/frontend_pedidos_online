import { describe, expect, it } from 'vitest';
import { formatOrderCode } from './order-code';

const trackingUuid = 'a1b2c3d4-0000-4000-8000-000000000000';

describe('formatOrderCode', () => {
  it('muestra el número del pedido', () => {
    expect(formatOrderCode({ orderNumber: 101, trackingUuid })).toBe('#101');
  });

  it('sin número usa el código corto de seguimiento', () => {
    expect(formatOrderCode({ orderNumber: null, trackingUuid })).toBe('#A1B2C3D4');
  });
});

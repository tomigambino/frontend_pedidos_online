import { describe, expect, it } from 'vitest';
import { getTotalLines } from './order-totals';

const delivery = { address: 'Mitre 123', notes: null, deliveryFee: 500 };

describe('getTotalLines', () => {
  it('no muestra desglose si el total son solo los productos', () => {
    expect(getTotalLines({ subtotal: 900, adjustments: [], delivery: null })).toEqual([]);
  });

  it('separa subtotal, envío, recargos y descuentos', () => {
    expect(
      getTotalLines({
        subtotal: 900,
        delivery,
        adjustments: [
          { reason: 'Descuento por efectivo', amount: -90 },
          { reason: 'Lluvia', amount: 200 },
        ],
      }),
    ).toEqual([
      { label: 'Subtotal', value: '$900' },
      { label: 'Envío', value: '$500' },
      { label: 'Descuento por efectivo', value: '-$90' },
      { label: 'Lluvia', value: '$200' },
    ]);
  });

  it('avisa cuando el envío se arregla con el repartidor', () => {
    const lines = getTotalLines({
      subtotal: 900,
      adjustments: [],
      delivery: { ...delivery, deliveryFee: null },
    });
    expect(lines[1]).toEqual({ label: 'Envío', value: 'A coordinar' });
  });
});

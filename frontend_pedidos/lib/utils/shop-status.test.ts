import { describe, expect, it } from 'vitest';
import { getShopStatus, type ShopStatusInput } from './shop-status';

// Viernes 16/10/2026, de 20:00 a 02:00 del sábado.
const tenant: ShopStatusInput = {
  isOpen: true,
  pickupDelayMinutes: 30,
  deliveryDelayMinutes: 45,
  schedule: {
    regular: [
      {
        id: 'viernes',
        dayOfWeek: 5,
        openingTime: '20:00',
        closingTime: '02:00',
        maxOrderTime: null,
        closesNextDay: true,
      },
    ],
    exceptions: [],
  },
};

function at(time: string, overrides: Partial<ShopStatusInput> = {}) {
  return getShopStatus({ ...tenant, ...overrides }, new Date(`${time}:00-03:00`));
}

describe('getShopStatus', () => {
  it('recibe pedidos durante el turno, también pasada la medianoche', () => {
    expect(at('2026-10-16T21:00')).toMatchObject({
      kind: 'receiving',
      detail: 'Turno de 20:00 a 02:00',
    });
    expect(at('2026-10-17T01:00').kind).toBe('receiving');
  });

  it('antes de abrir avisa para qué turno se puede pedir', () => {
    expect(at('2026-10-16T15:00')).toMatchObject({
      kind: 'off-hours',
      detail: 'Se puede pedir para el turno de 20:00 a 02:00',
    });
  });

  it('cuando ya no da el tiempo de preparar, el turno está por terminar', () => {
    expect(at('2026-10-17T01:45')).toMatchObject({
      kind: 'off-hours',
      title: 'Turno por terminar',
    });
  });

  it('sin turnos en el día no entran pedidos', () => {
    expect(at('2026-10-17T15:00')).toMatchObject({
      kind: 'off-hours',
      detail: 'No quedan turnos hoy: no entran pedidos',
    });
  });

  it('el interruptor apagado manda sobre los horarios', () => {
    expect(at('2026-10-16T21:00', { isOpen: false }).kind).toBe('closed');
  });
});

import { describe, expect, it } from 'vitest';
import { describeDelays, formatDelay, getDelay, getShortestDelay } from './delay';

const tenant = { pickupDelayMinutes: 20, deliveryDelayMinutes: 45 };

describe('demora del local', () => {
  it('usa la demora de cada tipo de entrega', () => {
    expect(getDelay(tenant, 'RETIRO_LOCAL')).toBe(20);
    expect(getDelay(tenant, 'ENVIO_DOMICILIO')).toBe(45);
    expect(getShortestDelay(tenant)).toBe(20);
  });

  it('pasa a horas desde los 60 minutos', () => {
    expect(formatDelay(45)).toBe('45 min');
    expect(formatDelay(60)).toBe('1 h');
    expect(formatDelay(75)).toBe('1 h 15 min');
  });

  it('describe solo las demoras cargadas', () => {
    expect(describeDelays(tenant)).toBe('retiro 20 min · envío 45 min');
    expect(describeDelays({ pickupDelayMinutes: 30, deliveryDelayMinutes: 30 })).toBe('30 min');
    expect(describeDelays({ pickupDelayMinutes: 0, deliveryDelayMinutes: 45 })).toBe('envío 45 min');
    expect(describeDelays({ pickupDelayMinutes: 0, deliveryDelayMinutes: 0 })).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { findNewOrders, keepPending } from './new-orders';

const web = (id: string) => ({ id, origin: 'WEB' as const });

describe('findNewOrders', () => {
  it('devuelve los pendientes que no se avisaron', () => {
    expect(findNewOrders([web('b'), web('a')], ['a'])).toEqual([web('b')]);
    expect(findNewOrders([web('a')], ['a'])).toEqual([]);
  });

  it('la primera vez no avisa los que ya estaban', () => {
    expect(findNewOrders([web('a')], null)).toEqual([]);
  });

  it('no avisa los pedidos cargados desde el panel', () => {
    expect(findNewOrders([{ id: 'p', origin: 'PANEL' }], [])).toEqual([]);
  });
});

describe('keepPending', () => {
  it('deja de contar el pedido atendido, aunque queden otros viejos pendientes', () => {
    expect(keepPending(['nuevo'], [{ id: 'viejo' }])).toEqual([]);
  });

  it('sigue contando el que nadie atendió', () => {
    expect(keepPending(['a', 'b'], [{ id: 'b' }, { id: 'viejo' }])).toEqual(['b']);
  });
});

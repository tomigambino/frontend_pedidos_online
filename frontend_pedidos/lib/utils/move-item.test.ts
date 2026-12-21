import { describe, expect, it } from 'vitest';
import { moveItem } from './move-item';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
const ids = (list: { id: string }[]) => list.map((item) => item.id).join('');

describe('moveItem', () => {
  it('sube y baja un lugar', () => {
    expect(ids(moveItem(items, 'c', -1))).toBe('acb');
    expect(ids(moveItem(items, 'a', 1))).toBe('bac');
  });

  it('no cambia nada en los extremos', () => {
    expect(moveItem(items, 'a', -1)).toBe(items);
    expect(moveItem(items, 'c', 1)).toBe(items);
  });
});

import { describe, expect, it } from 'vitest';
import { normalizeText } from './text';

describe('normalizeText', () => {
  it('ignora acentos, mayúsculas y espacios de los costados', () => {
    expect(normalizeText('  Hamburguesa CLÁSICA ')).toBe('hamburguesa clasica');
  });

  it('encuentra lo mismo con o sin acento', () => {
    expect(normalizeText('Tiramisú')).toContain(normalizeText('tiramisu'));
    expect(normalizeText('Tiramisu')).toContain(normalizeText('tiramisú'));
  });
});

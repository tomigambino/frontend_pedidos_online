import { describe, expect, it } from 'vitest';
import { newPasswordError } from './password';

describe('newPasswordError', () => {
  it('acepta una contraseña de 8 caracteres repetida igual', () => {
    expect(newPasswordError('12345678', '12345678')).toBeNull();
  });

  it('avisa si es corta', () => {
    expect(newPasswordError('1234567', '1234567')).toMatch(/al menos 8/);
  });

  it('avisa si no coinciden', () => {
    expect(newPasswordError('12345678', '12345679')).toMatch(/no coinciden/);
  });
});

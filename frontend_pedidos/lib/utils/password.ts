const MIN_PASSWORD_LENGTH = 8;

/** El backend rechaza las más largas. */
export const MAX_PASSWORD_LENGTH = 72;

export const PASSWORD_HINT = `Al menos ${MIN_PASSWORD_LENGTH} caracteres`;

/** Devuelve qué está mal en la contraseña nueva, o `null` si se puede guardar. */
export function newPasswordError(password: string, repeated: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña nueva tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres`;
  }
  if (password !== repeated) return 'Las contraseñas nuevas no coinciden';
  return null;
}

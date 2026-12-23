import { describe, expect, it } from 'vitest';
import { ApiError } from './client';
import { orNotFound } from './or-not-found';

const NEXT_NOT_FOUND = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

describe('orNotFound', () => {
  it('devuelve la respuesta cuando existe', async () => {
    await expect(orNotFound(Promise.resolve('local'))).resolves.toBe('local');
  });

  it.each([400, 404])('muestra la página de no encontrado con un %i', async (status) => {
    const request = Promise.reject(new ApiError('No encontrado', status));
    await expect(orNotFound(request)).rejects.toMatchObject(NEXT_NOT_FOUND);
  });

  it('no esconde los demás errores', async () => {
    const down = new ApiError('Error interno', 500);
    await expect(orNotFound(Promise.reject(down))).rejects.toBe(down);

    const network = new TypeError('fetch failed');
    await expect(orNotFound(Promise.reject(network))).rejects.toBe(network);
  });
});

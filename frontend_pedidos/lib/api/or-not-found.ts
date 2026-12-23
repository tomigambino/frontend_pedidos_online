import { notFound } from 'next/navigation';
import { ApiError } from './client';

/** 404: no existe. 400: el código del pedido está cortado o mal copiado. */
const NOT_FOUND_STATUSES = [400, 404];

/**
 * Para las páginas públicas: si la API no encuentra lo pedido, muestra la página
 * de "no encontrado" en vez de un error 500. Los demás errores siguen igual.
 */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && NOT_FOUND_STATUSES.includes(error.status)) {
      notFound();
    }
    throw error;
  }
}

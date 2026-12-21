import { describe, expect, it, vi } from 'vitest';
import { fetchAllPages } from './pagination';

function pagesOf(items: number[], limit: number) {
  return vi.fn(async (page: number) => ({
    data: items.slice((page - 1) * limit, page * limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.ceil(items.length / limit),
  }));
}

describe('fetchAllPages', () => {
  it('une todas las páginas en orden', async () => {
    const items = Array.from({ length: 250 }, (_, i) => i);
    const fetchPage = pagesOf(items, 100);
    expect(await fetchAllPages(fetchPage)).toEqual(items);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it('pide una sola página si alcanza', async () => {
    const fetchPage = pagesOf([1, 2], 100);
    expect(await fetchAllPages(fetchPage)).toEqual([1, 2]);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('devuelve una lista vacía si no hay nada', async () => {
    expect(await fetchAllPages(pagesOf([], 100))).toEqual([]);
  });

  it('falla si falla una página, para no mostrar un menú incompleto', async () => {
    const ok = pagesOf([1, 2, 3], 1);
    await expect(
      fetchAllPages((page) => (page === 2 ? Promise.reject(new Error('sin conexión')) : ok(page))),
    ).rejects.toThrow('sin conexión');
  });
});

import { apiClient } from './client';
import { fetchAllPages, MAX_PAGE_SIZE, type PaginatedResponse } from './pagination';

export interface ProductResponseDto {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: string;
}

export interface ProductFormValues {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image: File | null;
}

export function getProducts(slug: string) {
  return fetchAllPages((page) =>
    apiClient<PaginatedResponse<ProductResponseDto>>(
      `/${slug}/products?page=${page}&limit=${MAX_PAGE_SIZE}`,
    ),
  );
}

export function getProductsAdmin(slug: string) {
  return fetchAllPages((page) =>
    apiClient<PaginatedResponse<ProductResponseDto>>(
      `/${slug}/products/admin?page=${page}&limit=${MAX_PAGE_SIZE}`,
    ),
  );
}

function toFormData({ name, description, price, categoryId, image }: ProductFormValues) {
  const fd = new FormData();
  fd.append('name', name);
  fd.append('categoryId', categoryId);
  fd.append('price', String(price));
  if (description) fd.append('description', description);
  if (image) fd.append('image', image);
  return fd;
}

export function createProduct(slug: string, values: ProductFormValues) {
  return apiClient<ProductResponseDto>(`/${slug}/products`, {
    method: 'POST',
    body: toFormData(values),
  });
}

export function updateProduct(slug: string, id: string, values: ProductFormValues) {
  return apiClient<ProductResponseDto>(`/${slug}/products/${id}`, {
    method: 'PATCH',
    body: toFormData(values),
  });
}

export async function deleteProduct(slug: string, id: string) {
  await apiClient<unknown>(`/${slug}/products/${id}`, { method: 'DELETE' });
}

export function activateProduct(slug: string, id: string) {
  return apiClient<ProductResponseDto>(`/${slug}/products/${id}/activate`, {
    method: 'PATCH',
  });
}

export function hideProduct(slug: string, id: string) {
  return apiClient<ProductResponseDto>(`/${slug}/products/${id}/hide`, {
    method: 'PATCH',
  });
}

export function deleteProductImage(slug: string, id: string) {
  return apiClient<ProductResponseDto>(`/${slug}/products/${id}/image`, {
    method: 'DELETE',
  });
}

/** Guarda el orden en que se muestran: los ids van de primero a último. */
export function reorderProducts(slug: string, ids: string[]) {
  return apiClient<void>(`/${slug}/products/admin/order`, {
    method: 'PATCH',
    body: JSON.stringify({ ids }),
  });
}

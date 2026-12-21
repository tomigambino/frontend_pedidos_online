import { apiClient } from './client';
import { fetchAllPages, MAX_PAGE_SIZE, type PaginatedResponse } from './pagination';

export interface CategoryResponseDto {
  id: string;
  name: string;
  productCount: number;
  isActive: boolean;
}

export interface CreateCategoryDto {
  name: string;
}

export interface UpdateCategoryDto {
  name?: string;
}

export function getCategories(slug: string) {
  return fetchAllPages((page) =>
    apiClient<PaginatedResponse<CategoryResponseDto>>(
      `/${slug}/categories?page=${page}&limit=${MAX_PAGE_SIZE}`,
    ),
  );
}

export function getCategoriesAdmin(slug: string) {
  return fetchAllPages((page) =>
    apiClient<PaginatedResponse<CategoryResponseDto>>(
      `/${slug}/categories/admin?page=${page}&limit=${MAX_PAGE_SIZE}`,
    ),
  );
}

export function createCategory(slug: string, dto: CreateCategoryDto) {
  return apiClient<CategoryResponseDto>(`/${slug}/categories`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updateCategory(slug: string, id: string, dto: UpdateCategoryDto) {
  return apiClient<CategoryResponseDto>(`/${slug}/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export async function deleteCategory(slug: string, id: string) {
  await apiClient<unknown>(`/${slug}/categories/${id}`, { method: 'DELETE' });
}

export function activateCategory(slug: string, id: string) {
  return apiClient<CategoryResponseDto>(`/${slug}/categories/${id}/activate`, {
    method: 'PATCH',
  });
}

export function hideCategory(slug: string, id: string) {
  return apiClient<CategoryResponseDto>(`/${slug}/categories/${id}/hide`, {
    method: 'PATCH',
  });
}

/** Guarda el orden en que se muestran: los ids van de primero a último. */
export function reorderCategories(slug: string, ids: string[]) {
  return apiClient<void>(`/${slug}/categories/admin/order`, {
    method: 'PATCH',
    body: JSON.stringify({ ids }),
  });
}

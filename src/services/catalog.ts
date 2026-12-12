import { apiRequest, type ApiSuccess } from '@/services/api';

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  emoji: string | null;
  imageUrl: string | null;
};

export function getCategories(): Promise<ApiSuccess<CatalogCategory[]>> {
  return apiRequest<CatalogCategory[]>('/categories');
}

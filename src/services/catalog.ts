import { apiRequest, type ApiSuccess } from '@/services/api';

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  emoji: string | null;
  imageUrl: string | null;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: string;
  salePrice: string | null;
  effectivePrice: string;
  currency: 'PKR';
  imageUrl: string | null;
  variantsEnabled: boolean;
  availability: 'available' | 'unavailable' | 'untracked';
  category: { id: string; name: string; slug: string } | null;
  brand: { id: string; name: string } | null;
  variants: {
    id: string;
    sku: string;
    attributes: Record<string, string>;
    price: string;
    salePrice: string | null;
    effectivePrice: string;
    imageUrl: string | null;
    available: boolean;
  }[];
};

export type CatalogHome = {
  promotionalBanners: {
    id: string;
    imageUrl: string;
    altText: string;
    linkUrl: string | null;
  }[];
  categories: CatalogCategory[];
  recentProducts: CatalogProduct[];
  moreToExplore: CatalogProduct[];
};

export function getHome(): Promise<ApiSuccess<CatalogHome>> {
  return apiRequest<CatalogHome>('/home', {}, { includeAuthCookie: false });
}

export function getCategories(): Promise<ApiSuccess<CatalogCategory[]>> {
  return apiRequest<CatalogCategory[]>('/categories', {}, { includeAuthCookie: false });
}

export function getProducts(limit = 40): Promise<ApiSuccess<CatalogProduct[]>> {
  return apiRequest<CatalogProduct[]>(`/products?limit=${limit}`, {}, { includeAuthCookie: false });
}

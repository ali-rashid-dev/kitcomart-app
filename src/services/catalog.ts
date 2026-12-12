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

export type CatalogProductPage = ApiSuccess<CatalogProduct[]> & {
  meta: {
    pagination: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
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

export async function getProducts(limit = 100, page = 1): Promise<CatalogProductPage> {
  const result = await apiRequest<CatalogProduct[]>(
    `/products?limit=${limit}&page=${page}`,
    {},
    { includeAuthCookie: false },
  );
  return result as CatalogProductPage;
}

export async function getAllProducts(): Promise<CatalogProduct[]> {
  const products: CatalogProduct[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await getProducts(100, page);
    products.push(...result.data);
    hasNextPage = result.meta.pagination.hasNextPage;
    page += 1;
  }

  return products;
}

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
  thumbnailUrl: string | null;
  detailImageUrl: string | null;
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
    thumbnailUrl: string | null;
    detailImageUrl: string | null;
    available: boolean;
  }[];
};

export type CatalogProductPagination = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type CatalogProductPage = ApiSuccess<CatalogProduct[]> & {
  meta?: Record<string, unknown> & { pagination?: CatalogProductPagination };
};

export type CatalogProductSort = 'newest' | 'name_asc' | 'price_asc' | 'price_desc';

export type CatalogProductFilters = {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: CatalogProductSort;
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

export function getHome(signal?: AbortSignal): Promise<ApiSuccess<CatalogHome>> {
  return apiRequest<CatalogHome>('/home', { signal }, { includeAuthCookie: false });
}

export function getCategories(signal?: AbortSignal): Promise<ApiSuccess<CatalogCategory[]>> {
  return apiRequest<CatalogCategory[]>('/categories', { signal }, { includeAuthCookie: false });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

function parsePaginationMeta(
  meta: unknown,
  expectedPage: number,
  expectedLimit: number,
): CatalogProductPagination | undefined {
  if (!isRecord(meta) || !isRecord(meta.pagination)) return undefined;

  const pagination = meta.pagination;
  if (
    pagination.page !== expectedPage ||
    pagination.limit !== expectedLimit ||
    !isInteger(pagination.page) ||
    !isInteger(pagination.limit) ||
    !isInteger(pagination.totalItems) ||
    !isInteger(pagination.totalPages) ||
    typeof pagination.hasNextPage !== 'boolean' ||
    typeof pagination.hasPreviousPage !== 'boolean'
  ) {
    return undefined;
  }

  return {
    page: pagination.page,
    limit: pagination.limit,
    totalItems: pagination.totalItems,
    totalPages: pagination.totalPages,
    hasNextPage: pagination.hasNextPage,
    hasPreviousPage: pagination.hasPreviousPage,
  };
}

export async function getProducts(
  limit = 20,
  page = 1,
  filters: CatalogProductFilters = {},
  signal?: AbortSignal,
): Promise<CatalogProductPage> {
  const searchParams = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });
  for (const [key, value] of Object.entries(filters)) {
    if (value) searchParams.set(key, value);
  }

  const result = await apiRequest<CatalogProduct[]>(
    `/products?${searchParams.toString()}`,
    { signal },
    { includeAuthCookie: false },
  );
  const pagination = parsePaginationMeta(result.meta, page, limit);
  const meta = isRecord(result.meta) ? result.meta : {};

  return {
    ...result,
    meta: { ...meta, pagination },
  };
}

export async function getProduct(slug: string, signal?: AbortSignal): Promise<CatalogProduct> {
  const result = await apiRequest<CatalogProduct>(
    `/products/${encodeURIComponent(slug)}`,
    { signal },
    { includeAuthCookie: false },
  );
  return result.data;
}

export async function getAllProducts(): Promise<CatalogProduct[]> {
  const products: CatalogProduct[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await getProducts(100, page);
    products.push(...result.data);
    hasNextPage = result.meta?.pagination?.hasNextPage ?? result.data.length === 100;
    page += 1;
  }

  return products;
}

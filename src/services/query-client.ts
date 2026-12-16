import { QueryClient } from '@tanstack/react-query';

import { ApiRequestError } from '@/services/api';

export const queryKeys = {
  home: ['catalog', 'home'] as const,
  categories: ['catalog', 'categories'] as const,
  products: (filters: object) => ['catalog', 'products', filters] as const,
  product: (slug: string) => ['catalog', 'product', slug] as const,
  profile: (accountId: string | null) => ['profile', accountId] as const,
  orders: (accountId: string | null) => ['customer', 'orders', accountId] as const,
  order: (accountId: string | null, orderId: string) =>
    ['customer', 'order', accountId, orderId] as const,
  notifications: (accountId: string | null) =>
    ['customer', 'notifications', accountId] as const,
  cart: (accountId: string | null) => ['cart', accountId] as const,
  cartMutation: (accountId: string | null) => ['cart', accountId, 'mutation'] as const,
};

function shouldRetryQuery(failureCount: number, error: unknown) {
  if (failureCount >= 2 || !(error instanceof ApiRequestError)) return false;
  return (
    error.code === 'TIMEOUT' ||
    error.code === 'NETWORK_ERROR' ||
    error.status === 408 ||
    error.status === 429 ||
    error.status >= 500
  );
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: shouldRetryQuery,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 4000),
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: false,
    },
  },
});

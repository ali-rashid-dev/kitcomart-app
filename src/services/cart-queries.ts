import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/use-auth';
import { ApiRequestError, apiRequest } from '@/services/api';
import type { CatalogProduct } from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

export type CartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  sku: string | null;
  attributes: Record<string, string>;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  discountPercent: number;
  originalTotal: number;
  quantity: number;
  unit: string;
  image: string;
  maxQuantity: number;
  total: number;
  enabled: boolean;
};

export type CartTotals = {
  subtotal: number;
  originalSubtotal: number;
  discountAmount: number;
  discountPercent: number;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  total: number;
  itemCount: number;
};

type CartResponse = {
  id: string;
  lines: CartLine[];
  totals: CartTotals;
};

export type CartState = {
  status: 'idle' | 'loading' | 'success' | 'error';
  lines: CartLine[];
  totals: CartTotals;
  error?: string;
  needsSignIn?: boolean;
};

type CartMutationInput =
  | {
      type: 'add';
      product: CatalogProduct;
      productId: string;
      quantity: number;
      variantId?: string;
    }
  | {
      type: 'update';
      productId: string;
      quantity: number;
      variantId?: string | null;
    }
  | {
      type: 'remove';
      productId: string;
      variantId?: string | null;
    };

type MutationContext = {
  previousCart?: CartResponse;
  queryKey: ReturnType<typeof queryKeys.cart>;
};

const emptyTotals: CartTotals = {
  subtotal: 0,
  originalSubtotal: 0,
  discountAmount: 0,
  discountPercent: 0,
  deliveryFee: 0,
  platformFee: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
};

async function requestCart(signal?: AbortSignal): Promise<CartResponse> {
  const response = await apiRequest<CartResponse>('/cart', { signal });
  return response.data;
}

function getOptimisticLine(
  product: CatalogProduct,
  quantity: number,
  variantId?: string,
): CartLine {
  const variant = product.variants.find((item) => item.id === variantId);
  const price = Number(variant?.price ?? product.price);
  const salePriceValue = variant?.salePrice ?? (variant ? null : product.salePrice);
  const salePrice = salePriceValue === null ? null : Number(salePriceValue);
  const hasSale = salePrice !== null && salePrice > 0 && salePrice < price;
  const effectivePrice = hasSale ? salePrice : price;
  const attributes = variant?.attributes ?? {};
  const attributeLabel = Object.entries(attributes)
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ');

  return {
    id: `optimistic:${product.id}:${variantId ?? 'simple'}`,
    productId: product.id,
    variantId: variant?.id ?? null,
    sku: variant?.sku ?? null,
    attributes,
    name: product.name,
    slug: product.slug,
    price,
    salePrice,
    effectivePrice,
    discountPercent: hasSale ? Math.round(((price - effectivePrice) / price) * 100) : 0,
    originalTotal: Math.round(price * quantity * 100) / 100,
    quantity,
    unit: attributeLabel || (product.category?.name ? `1 ${product.category.name.toLowerCase()}` : '1 pack'),
    image: variant?.thumbnailUrl || variant?.imageUrl || product.thumbnailUrl || product.imageUrl || '🛒',
    maxQuantity: 99,
    total: Math.round(effectivePrice * quantity * 100) / 100,
    enabled: true,
  };
}

function calculateOptimisticTotals(lines: CartLine[]): CartTotals {
  const activeLines = lines.filter((line) => line.enabled);
  const subtotal = Math.round(
    activeLines.reduce((sum, line) => sum + line.effectivePrice * line.quantity, 0) * 100,
  ) / 100;
  const originalSubtotal = Math.round(
    activeLines.reduce((sum, line) => sum + line.price * line.quantity, 0) * 100,
  ) / 100;
  const discountAmount = Math.max(0, Math.round((originalSubtotal - subtotal) * 100) / 100);
  const deliveryFee = subtotal <= 0 ? 0 : subtotal >= 3000 ? 0 : subtotal >= 2000 ? 40 : subtotal >= 1000 ? 70 : 100;
  const platformFee = subtotal > 0 ? 20 : 0;
  const tax = 0;

  return {
    subtotal,
    originalSubtotal,
    discountAmount,
    discountPercent: originalSubtotal > 0 && discountAmount > 0
      ? Math.round((discountAmount / originalSubtotal) * 100)
      : 0,
    deliveryFee,
    platformFee,
    tax,
    total: Math.round((subtotal + deliveryFee + platformFee + tax) * 100) / 100,
    itemCount: activeLines.reduce((count, line) => count + line.quantity, 0),
  };
}

function applyOptimisticMutation(cart: CartResponse, input: CartMutationInput): CartResponse {
  const lineIndex = cart.lines.findIndex(
    (line) => line.productId === input.productId && line.variantId === (input.variantId ?? null),
  );
  let lines = cart.lines;

  if (input.type === 'add') {
    if (lineIndex >= 0) {
      lines = cart.lines.map((line, index) =>
        index === lineIndex
          ? {
              ...line,
              quantity: line.quantity + input.quantity,
              originalTotal: line.price * (line.quantity + input.quantity),
              total: line.effectivePrice * (line.quantity + input.quantity),
            }
          : line,
      );
    } else {
      lines = [...cart.lines, getOptimisticLine(input.product, input.quantity, input.variantId)];
    }
  } else if (input.type === 'remove' || input.quantity === 0) {
    lines = cart.lines.filter((_, index) => index !== lineIndex);
  } else if (lineIndex >= 0) {
    lines = cart.lines.map((line, index) =>
      index === lineIndex
        ? {
            ...line,
            quantity: input.quantity,
            originalTotal: line.price * input.quantity,
            total: line.effectivePrice * input.quantity,
          }
        : line,
    );
  }

  return { ...cart, lines, totals: calculateOptimisticTotals(lines) };
}

async function sendCartMutation(input: CartMutationInput): Promise<CartResponse> {
  const method = input.type === 'add' ? 'POST' : input.type === 'update' ? 'PATCH' : 'DELETE';
  const body = {
    productId: input.productId,
    ...(input.variantId ? { variantId: input.variantId } : {}),
    ...(input.type !== 'remove' ? { quantity: input.quantity } : {}),
  };
  const response = await apiRequest<CartResponse>(
    '/cart/items',
    { method, body: JSON.stringify(body) },
  );
  return response.data;
}

export function useCartState(): CartState & { refetch: () => Promise<void> } {
  const auth = useAuth();
  const accountId = auth.status === 'authenticated' ? auth.user?.id ?? null : null;
  const query = useQuery({
    queryKey: queryKeys.cart(accountId),
    queryFn: ({ signal }) => requestCart(signal),
    enabled: Boolean(accountId),
    staleTime: 15 * 1000,
  });
  const isPending = query.isPending && query.fetchStatus !== 'idle';

  return {
    status: query.isError ? 'error' : query.data ? 'success' : isPending ? 'loading' : 'idle',
    lines: query.data?.lines ?? [],
    totals: query.data?.totals ?? emptyTotals,
    error: query.error instanceof Error ? query.error.message : undefined,
    needsSignIn: query.error instanceof ApiRequestError && query.error.status === 401,
    refetch: async () => {
      await query.refetch();
    },
  };
}

export function useCartLine(productId: string, variantId?: string | null) {
  const auth = useAuth();
  const accountId = auth.status === 'authenticated' ? auth.user?.id ?? null : null;

  return useQuery({
    queryKey: queryKeys.cart(accountId),
    queryFn: ({ signal }) => requestCart(signal),
    enabled: Boolean(accountId),
    staleTime: 15 * 1000,
    select: (cart) =>
      cart.lines.find(
        (line) => line.productId === productId && line.variantId === (variantId ?? null),
      ),
  });
}

export function useCartMutations() {
  const auth = useAuth();
  const accountId = auth.status === 'authenticated' ? auth.user?.id ?? null : null;
  const queryClient = useQueryClient();
  const queryKey = queryKeys.cart(accountId);
  const mutationKey = queryKeys.cartMutation(accountId);
  const mutation = useMutation<CartResponse, Error, CartMutationInput, MutationContext>({
    mutationKey,
    scope: { id: `cart-${accountId ?? 'signed-out'}` },
    mutationFn: sendCartMutation,
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      const previousCart = queryClient.getQueryData<CartResponse>(queryKey);
      if (previousCart || input.type === 'add') {
        const cart = previousCart ?? { id: '', lines: [], totals: emptyTotals };
        queryClient.setQueryData(queryKey, applyOptimisticMutation(cart, input));
      }
      return { previousCart, queryKey };
    },
    onError: (_error, _input, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(context.queryKey, context.previousCart);
      } else if (context) {
        queryClient.removeQueries({ queryKey: context.queryKey, exact: true });
      }
    },
    onSuccess: (cart, _input, context) => {
      queryClient.setQueryData(context.queryKey, cart);
    },
    onSettled: (_cart, error, _input, context) => {
      if (error && context) {
        return queryClient.invalidateQueries({ queryKey: context.queryKey, exact: true });
      }
    },
    retry: false,
  });
  const isPending = useIsMutating({ mutationKey }) > 0;

  async function mutate(input: CartMutationInput): Promise<CartResponse | null> {
    if (!accountId) {
      throw new ApiRequestError('Sign in to manage your cart.', 401, 'UNAUTHORIZED');
    }
    if (queryClient.isMutating({ mutationKey }) > 0) return null;
    return mutation.mutateAsync(input);
  }

  return {
    isPending,
    add: (product: CatalogProduct, quantity = 1, variantId?: string) =>
      mutate({ type: 'add', product, productId: product.id, quantity, variantId }),
    updateQuantity: (productId: string, quantity: number, variantId?: string | null) =>
      mutate({ type: 'update', productId, quantity, variantId }),
    remove: (productId: string, variantId?: string | null) =>
      mutate({ type: 'remove', productId, variantId }),
  };
}

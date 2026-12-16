import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/use-auth';
import { authClient } from '@/lib/auth-client';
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

type CartMutationVariables = {
  input: CartMutationInput;
  accountId: string;
  authCookie: string | null;
};

const cartMutationReservations = new Set<string>();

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

async function sendCartMutation({
  input,
  accountId,
  authCookie,
}: CartMutationVariables): Promise<CartResponse> {
  const currentCookie = await authClient.getCookie();
  if (currentCookie !== authCookie) {
    throw new ApiRequestError(
      'Your account changed before this cart update could be sent.',
      401,
      'STALE_ACCOUNT',
    );
  }

  const { data: session, error } = await authClient.getSession({
    query: { disableCookieCache: true },
  });
  if (error || session?.user.id !== accountId) {
    throw new ApiRequestError(
      'Your account changed before this cart update could be sent.',
      401,
      'STALE_ACCOUNT',
    );
  }
  if ((await authClient.getCookie()) !== authCookie) {
    throw new ApiRequestError(
      'Your account changed before this cart update could be sent.',
      401,
      'STALE_ACCOUNT',
    );
  }

  const method = input.type === 'add' ? 'POST' : input.type === 'update' ? 'PATCH' : 'DELETE';
  const body = {
    productId: input.productId,
    ...(input.variantId ? { variantId: input.variantId } : {}),
    ...(input.type !== 'remove' ? { quantity: input.quantity } : {}),
  };
  const response = await apiRequest<CartResponse>(
    '/cart/items',
    { method, body: JSON.stringify(body) },
    { authCookie },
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
  const mutationKey = queryKeys.cartMutation(accountId);
  const mutation = useMutation<CartResponse, Error, CartMutationVariables, MutationContext>({
    mutationKey,
    scope: { id: `cart-${accountId ?? 'signed-out'}` },
    mutationFn: sendCartMutation,
    onMutate: async ({ accountId: mutationAccountId }) => {
      const mutationQueryKey = queryKeys.cart(mutationAccountId);
      await queryClient.cancelQueries({ queryKey: mutationQueryKey, exact: true });
      return {
        previousCart: queryClient.getQueryData<CartResponse>(mutationQueryKey),
        queryKey: mutationQueryKey,
      };
    },
    onError: (_error, _input, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(context.queryKey, context.previousCart);
      } else if (context) {
        queryClient.removeQueries({ queryKey: context.queryKey, exact: true });
      }
    },
    onSuccess: (cart, _variables, context) => {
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
    if (
      queryClient.isMutating({ mutationKey }) > 0 ||
      cartMutationReservations.has(accountId)
    ) return null;

    cartMutationReservations.add(accountId);
    try {
      const authCookie = await authClient.getCookie();
      return await mutation.mutateAsync({ input, accountId, authCookie });
    } finally {
      cartMutationReservations.delete(accountId);
    }
  }

  return {
    isPending,
    add: (product: CatalogProduct, quantity = 1, variantId?: string) =>
      mutate({ type: 'add', productId: product.id, quantity, variantId }),
    updateQuantity: (productId: string, quantity: number, variantId?: string | null) =>
      mutate({ type: 'update', productId, quantity, variantId }),
    remove: (productId: string, variantId?: string | null) =>
      mutate({ type: 'remove', productId, variantId }),
  };
}

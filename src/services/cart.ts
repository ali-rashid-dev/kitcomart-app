import { useSyncExternalStore } from 'react';

import { ApiRequestError, apiRequest } from '@/services/api';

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

let state: CartState = { status: 'idle', lines: [], totals: emptyTotals };
let loading = false;
let accountId: string | null | undefined;
let accountGeneration = 0;
let requestQueue: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

function setState(next: CartState) {
  state = next;
  emitChange();
}

async function requestCart(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', body?: object) {
  const response = await apiRequest<CartResponse>(
    method === 'GET' ? '/cart' : '/cart/items',
    {
      method,
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
  );
  return response.data;
}

function enqueueCartRequest(
  generation: number,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: object,
) {
  const request = requestQueue.then(() => {
    if (generation !== accountGeneration) return undefined;
    return requestCart(method, body);
  });
  requestQueue = request.then(() => undefined, () => undefined);
  return request;
}

async function applyMutation(method: 'POST' | 'PATCH' | 'DELETE', body: object): Promise<boolean> {
  const generation = accountGeneration;
  setState({ ...state, status: 'loading', error: undefined });
  try {
    const cart = await enqueueCartRequest(generation, method, body);
    if (!cart || generation !== accountGeneration) return false;
    setState({ status: 'success', lines: cart.lines, totals: cart.totals });
    return true;
  } catch (cause) {
    if (generation !== accountGeneration) return false;
    const error = cause instanceof Error ? cause.message : 'Unable to update your cart.';
    setState({
      ...state,
      status: 'error',
      error,
      needsSignIn: cause instanceof ApiRequestError && cause.status === 401,
    });
    throw cause;
  }
}

export const cartStore = {
  getSnapshot(): CartState {
    return state;
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  setAccount(nextAccountId: string | null) {
    if (accountId === nextAccountId) return;
    accountId = nextAccountId;
    accountGeneration += 1;
    loading = false;
    setState({ status: 'idle', lines: [], totals: emptyTotals });
    if (nextAccountId) void this.load(true);
  },

  async load(force = false) {
    if (!accountId) return;
    if (loading || (state.status === 'success' && !force)) return;
    const generation = accountGeneration;
    loading = true;
    setState({ ...state, status: 'loading', error: undefined });
    try {
      const cart = await enqueueCartRequest(generation, 'GET');
      if (!cart || generation !== accountGeneration) return;
      setState({ status: 'success', lines: cart.lines, totals: cart.totals });
    } catch (cause) {
      if (generation !== accountGeneration) return;
      setState({
        ...state,
        status: 'error',
        error: cause instanceof Error ? cause.message : 'Unable to load your cart.',
        needsSignIn: cause instanceof ApiRequestError && cause.status === 401,
      });
    } finally {
      if (generation === accountGeneration) loading = false;
    }
  },

  add(productId: string, quantity = 1, variantId?: string) {
    return applyMutation('POST', { productId, quantity, ...(variantId ? { variantId } : {}) });
  },

  updateQuantity(productId: string, quantity: number, variantId?: string | null) {
    return applyMutation('PATCH', { productId, quantity, ...(variantId ? { variantId } : {}) });
  },

  remove(productId: string, variantId?: string | null) {
    return applyMutation('DELETE', { productId, ...(variantId ? { variantId } : {}) });
  },
};

export function useCartState(): CartState {
  return useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getSnapshot);
}

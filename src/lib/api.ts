import { z } from 'zod';

import { apiRequest } from '@/services/api';
import type { CatalogCategory, CatalogHome, CatalogProduct } from '@/services/catalog';
import type { CartLine, CartTotals } from '@/services/cart-queries';
import type { AccountProfile } from '@/services/profile';

export type PlaceOrderInput = {
  fullName: string;
  phone: string;
  house: string;
  street: string;
  area: string;
  city: string;
  postal: string;
  notes?: string | null;
};

export const placeOrderSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.').max(100),
  phone: z.string().trim().min(1, 'Enter your phone number.').max(20),
  house: z.string().trim().min(1, 'Enter your house or apartment number.').max(100),
  street: z.string().trim().min(1, 'Enter your street.').max(100),
  area: z.string().trim().min(1, 'Enter your area or neighborhood.').max(100),
  city: z.string().trim().min(1, 'Enter your city.').max(100),
  postal: z.string().trim().min(1, 'Enter your postal code.').max(20),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type CustomerOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  placedAt: string;
  deliveryDate: string;
  deliverySlot: string;
  cancelReason?: string | null;
  cancelledAt?: string | null;
  subtotal: number;
  originalSubtotal?: number;
  discountAmount?: number;
  discountPercent?: number;
  deliveryFee: number;
  platformFee: number;
  total: number;
  address: {
    fullName: string;
    phone: string;
    house: string;
    street: string;
    area: string;
    city: string;
    postal: string;
    notes?: string | null;
  };
  items: {
    productId: string;
    variantId?: string | null;
    sku?: string | null;
    variantAttributes?: Record<string, string>;
    name: string;
    price: number;
    originalPrice?: number;
    quantity: number;
    unit: string;
    image: string;
  }[];
  timeline: { status: OrderStatus; at: string }[];
};

export type AppNotification = {
  id: string;
  kind:
    | 'placed'
    | 'confirmed'
    | 'packed'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled'
    | 'promotion';
  title: string;
  body: string;
  orderId?: string | null;
  read: boolean;
  at: string;
};

export type CartResponse = {
  id: string;
  lines: CartLine[];
  totals: CartTotals;
};

export const customerApi = {
  home: (signal?: AbortSignal) =>
    apiRequest<CatalogHome>('/home', { signal }, { includeAuthCookie: false }),
  categories: (signal?: AbortSignal) =>
    apiRequest<CatalogCategory[]>('/categories', { signal }, { includeAuthCookie: false }),
  products: (query: string, signal?: AbortSignal) =>
    apiRequest<CatalogProduct[]>(`/products${query ? `?${query}` : ''}`, { signal }, { includeAuthCookie: false }),
  product: (slug: string, signal?: AbortSignal) =>
    apiRequest<CatalogProduct>(`/products/${encodeURIComponent(slug)}`, { signal }, { includeAuthCookie: false }),
  cart: (signal?: AbortSignal, authCookie?: string | null) =>
    apiRequest<CartResponse>(
      '/cart',
      { signal },
      authCookie === undefined ? {} : { authCookie },
    ),
  addCartItem: (input: { productId: string; variantId?: string; quantity: number }) =>
    apiRequest<CartResponse>('/cart/items', { method: 'POST', body: JSON.stringify(input) }),
  updateCartItem: (input: { productId: string; variantId?: string | null; quantity: number }) =>
    apiRequest<CartResponse>('/cart/items', { method: 'PATCH', body: JSON.stringify(input) }),
  removeCartItem: (input: { productId: string; variantId?: string | null }) =>
    apiRequest<CartResponse>('/cart/items', { method: 'DELETE', body: JSON.stringify(input) }),
  profile: () => apiRequest<AccountProfile>('/profile'),
  updateProfile: (input: Record<string, unknown>) =>
    apiRequest<AccountProfile>('/profile', { method: 'PATCH', body: JSON.stringify(input) }),
  placeOrder: (input: PlaceOrderInput, authCookie?: string | null) =>
    apiRequest<CustomerOrder>(
      '/checkout',
      { method: 'POST', body: JSON.stringify(input) },
      authCookie === undefined ? {} : { authCookie },
    ),
  orders: (signal?: AbortSignal) => apiRequest<CustomerOrder[]>('/orders', { signal }),
  order: (id: string, signal?: AbortSignal) =>
    apiRequest<CustomerOrder>(`/orders/${encodeURIComponent(id)}`, { signal }),
  cancelOrder: (id: string, reason: string) =>
    apiRequest<CustomerOrder>(`/orders/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  reorder: (id: string) =>
    apiRequest<{ success: boolean; itemCount: number }>(
      `/orders/${encodeURIComponent(id)}/reorder`,
      { method: 'POST', body: '{}' },
    ),
  notifications: (signal?: AbortSignal) =>
    apiRequest<AppNotification[]>('/notifications', { signal }),
  markNotificationRead: (id: string) =>
    apiRequest<boolean>(`/notifications/${encodeURIComponent(id)}`, { method: 'PATCH', body: '{}' }),
  markAllNotificationsRead: () =>
    apiRequest<boolean>('/notifications', { method: 'POST', body: '{}' }),
  dismissNotification: (id: string) =>
    apiRequest<boolean>(`/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

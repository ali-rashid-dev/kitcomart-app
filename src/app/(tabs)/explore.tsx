import { useLocalSearchParams } from 'expo-router';

import { StorefrontShopScreen } from '@/components/storefront-shop-screen';

function firstParam(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : value?.[0] ?? '';
}

export default function ExploreScreen() {
  const params = useLocalSearchParams<{
    category?: string | string[];
    brand?: string | string[];
    search?: string | string[];
    q?: string | string[];
    query?: string | string[];
    focus?: string | string[];
  }>();
  const initialSearch = firstParam(params.search) || firstParam(params.q) || firstParam(params.query);
  const key = [
    firstParam(params.category),
    firstParam(params.brand),
    initialSearch,
    firstParam(params.focus),
  ].join(':');

  return <StorefrontShopScreen key={key} />;
}

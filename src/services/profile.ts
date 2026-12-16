import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authClient } from '@/lib/auth-client';
import { ApiRequestError, apiRequest } from '@/services/api';
import { queryKeys } from '@/services/query-client';

export type AccountProfile = {
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: 'USER' | 'ADMIN';
  phone: string | null;
  houseNo: string | null;
  street: string | null;
  area: string | null;
  city: string | null;
  postalCode: string | null;
  createdAt: string;
  updatedAt: string;
  memberSince: string;
};

export type ProfileUpdate = {
  name: string;
  phone?: string;
  houseNo?: string;
  street?: string;
  area?: string;
  city?: string;
  postalCode?: string;
};

async function getAccountCookie(accountId: string) {
  const cookie = await authClient.getCookie();
  const { data: session, error } = await authClient.getSession({
    query: { disableCookieCache: true },
  });

  if (error || session?.user.id !== accountId || (await authClient.getCookie()) !== cookie) {
    throw new ApiRequestError(
      'Your account changed before this profile request could be sent.',
      401,
      'STALE_ACCOUNT',
    );
  }

  return cookie;
}

async function fetchProfile(accountId: string, signal?: AbortSignal): Promise<AccountProfile> {
  const authCookie = await getAccountCookie(accountId);
  const response = await apiRequest<AccountProfile>(
    '/profile',
    { signal },
    { authCookie },
  );

  if ((await getAccountCookie(accountId)) !== authCookie) {
    throw new ApiRequestError(
      'Your account changed while loading this profile.',
      401,
      'STALE_ACCOUNT',
    );
  }

  return response.data;
}

async function saveProfile({
  accountId,
  profile,
}: {
  accountId: string;
  profile: ProfileUpdate;
}): Promise<AccountProfile> {
  const authCookie = await getAccountCookie(accountId);
  const response = await apiRequest<AccountProfile>(
    '/profile',
    { method: 'PATCH', body: JSON.stringify(profile) },
    { authCookie },
  );

  if ((await getAccountCookie(accountId)) !== authCookie) {
    throw new ApiRequestError(
      'Your account changed while saving this profile.',
      401,
      'STALE_ACCOUNT',
    );
  }

  return response.data;
}

export function useAccountProfile(accountId: string | null) {
  return useQuery({
    queryKey: queryKeys.profile(accountId),
    queryFn: ({ signal }) => {
      if (!accountId) {
        throw new ApiRequestError('Sign in to view your profile.', 401, 'UNAUTHORIZED');
      }
      return fetchProfile(accountId, signal);
    },
    enabled: Boolean(accountId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateAccountProfile(accountId: string | null) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.profile(accountId);

  return useMutation({
    mutationKey: ['profile', accountId, 'update'],
    mutationFn: (profile: ProfileUpdate) => {
      if (!accountId) {
        throw new ApiRequestError('Sign in to update your profile.', 401, 'UNAUTHORIZED');
      }
      return saveProfile({ accountId, profile });
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKey, profile);
    },
  });
}

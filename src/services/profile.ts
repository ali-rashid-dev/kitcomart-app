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

type ProfileUpdateVariables = {
  accountId: string;
  profile: ProfileUpdate;
};

const confirmedProfileSaves = new Map<string, ProfileUpdate>();

function isSameProfileUpdate(left: ProfileUpdate, right: ProfileUpdate) {
  const keys: (keyof ProfileUpdate)[] = [
    'name',
    'phone',
    'houseNo',
    'street',
    'area',
    'city',
    'postalCode',
  ];
  return keys.every((key) => (left[key] ?? '') === (right[key] ?? ''));
}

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
  if (!cookie) {
    throw new ApiRequestError(
      'Your sign-in credentials are unavailable. Please sign in again.',
      401,
      'UNAUTHORIZED',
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
}: ProfileUpdateVariables): Promise<AccountProfile> {
  const confirmedProfile = confirmedProfileSaves.get(accountId);
  if (confirmedProfile) {
    const savedProfile = await fetchProfile(accountId);
    confirmedProfileSaves.delete(accountId);
    if (isSameProfileUpdate(confirmedProfile, profile)) {
      return savedProfile;
    }
  }

  const authCookie = await getAccountCookie(accountId);
  const response = await apiRequest<AccountProfile>(
    '/profile',
    { method: 'PATCH', body: JSON.stringify(profile) },
    { authCookie },
  );

  confirmedProfileSaves.set(accountId, { ...profile });
  if ((await getAccountCookie(accountId)) !== authCookie) {
    throw new ApiRequestError(
      'Your account changed while saving this profile.',
      401,
      'STALE_ACCOUNT',
    );
  }

  confirmedProfileSaves.delete(accountId);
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

  const mutation = useMutation({
    mutationKey: ['profile', accountId, 'update'],
    mutationFn: (variables: ProfileUpdateVariables) => {
      if (!variables.accountId) {
        throw new ApiRequestError('Sign in to update your profile.', 401, 'UNAUTHORIZED');
      }
      return saveProfile(variables);
    },
    onSuccess: (profile, variables) => {
      queryClient.setQueryData(queryKeys.profile(variables.accountId), profile);
    },
  });

  return {
    ...mutation,
    save: (profile: ProfileUpdate) => {
      if (!accountId) {
        return Promise.reject(
          new ApiRequestError('Sign in to update your profile.', 401, 'UNAUTHORIZED'),
        );
      }
      return mutation.mutateAsync({ accountId, profile });
    },
  };
}

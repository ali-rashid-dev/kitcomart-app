import { authClient } from '@/lib/auth-client';

export function useAuth() {
  const session = authClient.useSession();
  const hasUser = Boolean(session.data?.user);
  const isConfirmedSignedOut =
    session.data === null && (!session.error || session.error.status === 401);
  const status = session.isPending
    ? 'loading'
    : hasUser
      ? 'authenticated'
      : isConfirmedSignedOut
        ? 'unauthenticated'
        : 'unknown';

  return {
    user: session.data?.user ?? (status === 'unauthenticated' ? null : undefined),
    session: session.data?.session ?? (status === 'unauthenticated' ? null : undefined),
    loading: status === 'loading' || status === 'unknown',
    isAuthenticated: hasUser,
    status,
    error: status === 'unknown' ? session.error : null,
  };
}

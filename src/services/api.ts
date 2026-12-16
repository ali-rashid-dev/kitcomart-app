import { authClient } from '@/lib/auth-client';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const REQUEST_TIMEOUT_MS = 15_000;

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
  requestId: string;
};

export type ApiFailure = {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
  requestId?: string;
};

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

function getApiUrl(endpoint: string): string {
  if (!API_URL) {
    throw new ApiRequestError('The API URL is not configured.', 0, 'CONFIGURATION_ERROR');
  }
  if (!endpoint.startsWith('/') || endpoint.startsWith('//') || endpoint.includes('\\')) {
    throw new ApiRequestError('API endpoint must be a relative path.', 0, 'INVALID_ENDPOINT');
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(API_URL);
  } catch {
    throw new ApiRequestError('The API URL is invalid.', 0, 'CONFIGURATION_ERROR');
  }
  if (baseUrl.protocol !== 'https:' && baseUrl.hostname !== 'localhost') {
    throw new ApiRequestError('The API URL must use HTTPS.', 0, 'INSECURE_API_URL');
  }

  const requestUrl = new URL(`/api/v1${endpoint}`, baseUrl);
  if (requestUrl.pathname !== '/api/v1' && !requestUrl.pathname.startsWith('/api/v1/')) {
    throw new ApiRequestError('API endpoint must stay within /api/v1.', 0, 'INVALID_ENDPOINT');
  }
  if (requestUrl.hash) {
    throw new ApiRequestError('API endpoint cannot include a URL fragment.', 0, 'INVALID_ENDPOINT');
  }
  return requestUrl.toString();
}

function isApiFailure(value: unknown): value is ApiFailure {
  return typeof value === 'object' && value !== null && 'success' in value && value.success === false;
}

function isApiSuccess(value: unknown): value is ApiSuccess<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    value.success === true &&
    'data' in value &&
    'requestId' in value &&
    typeof value.requestId === 'string'
  );
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  requestOptions: { includeAuthCookie?: boolean; authCookie?: string | null } = {},
): Promise<ApiSuccess<T>> {
  const url = getApiUrl(endpoint);
  const cookie = requestOptions.authCookie !== undefined
    ? requestOptions.authCookie
    : requestOptions.includeAuthCookie === false
      ? undefined
      : await authClient.getCookie();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (cookie) {
    headers.set('Cookie', cookie);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  if (options.signal?.aborted) {
    controller.abort();
  } else {
    options.signal?.addEventListener('abort', abortFromCaller, { once: true });
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'omit',
      signal: controller.signal,
    });

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      if (controller.signal.aborted) {
        const timedOut = !options.signal?.aborted;
        throw new ApiRequestError(
          timedOut
            ? 'The API request timed out.'
            : 'The API request was cancelled.',
          0,
          timedOut ? 'TIMEOUT' : 'ABORTED',
        );
      }
      throw new ApiRequestError(
        'The API returned an invalid response.',
        response.status,
        'INVALID_RESPONSE',
        response.headers.get('X-Request-Id') ?? undefined,
      );
    }

    if (!response.ok || isApiFailure(result)) {
      const failure = isApiFailure(result) ? result : undefined;
      throw new ApiRequestError(
        failure?.error?.message ?? 'API request failed.',
        response.status,
        failure?.error?.code ?? 'API_ERROR',
        failure?.requestId ?? response.headers.get('X-Request-Id') ?? undefined,
      );
    }

    if (!isApiSuccess(result)) {
      throw new ApiRequestError(
        'The API returned an invalid response.',
        response.status,
        'INVALID_RESPONSE',
        response.headers.get('X-Request-Id') ?? undefined,
      );
    }

    return result as ApiSuccess<T>;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    const timedOut = controller.signal.aborted && !options.signal?.aborted;
    throw new ApiRequestError(
      timedOut
        ? 'The API request timed out.'
        : options.signal?.aborted
          ? 'The API request was cancelled.'
          : 'Unable to reach the API.',
      0,
      timedOut ? 'TIMEOUT' : options.signal?.aborted ? 'ABORTED' : 'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timeoutId);
    options.signal?.removeEventListener('abort', abortFromCaller);
  }
}

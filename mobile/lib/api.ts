import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveApiBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (configuredUrl) return configuredUrl.replace(/\/$/, '');
  if (Platform.OS === 'web') return 'http://localhost:4000';

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    try {
      const host = new URL(hostUri.includes('://') ? hostUri : `http://${hostUri}`).hostname;
      if (host) return `http://${host}:4000`;
    } catch {
      // Fall back to localhost when Expo does not provide a usable development host.
    }
  }
  return 'http://localhost:4000';
}

const API_BASE_URL = resolveApiBaseUrl();

export type ApiOptions = {
  method?: string;
  token?: string;
  body?: unknown;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    });
  } catch {
    throw new ApiError(`Could not reach ${API_BASE_URL}. Check that the backend is running and reachable from this device.`, 0);
  }

  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = Array.isArray(payload?.error?.details)
      ? payload.error.details.map(({ path: field, message }: { path: string; message: string }) => `${field}: ${message}`).join(' ')
      : '';
    throw new ApiError([payload?.error?.message || 'Something went wrong. Please try again.', details].filter(Boolean).join(' '), response.status);
  }
  return (payload?.data ?? payload) as T;
}

export { API_BASE_URL };
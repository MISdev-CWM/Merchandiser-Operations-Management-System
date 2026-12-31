const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(path, { token, method = 'GET', body, headers = {} } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError('Could not reach the service. Check the API URL and try again.', 0, 'NETWORK_ERROR');
  }

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validationDetails = Array.isArray(payload?.error?.details)
      ? payload.error.details.map(({ path, message }) => `${path}: ${message}`).join(' ')
      : '';
    throw new ApiError(
      [payload?.error?.message || 'Something went wrong. Please try again.', validationDetails].filter(Boolean).join(' '),
      response.status,
      payload?.error?.code,
    );
  }
  return payload?.pagination ? payload : payload?.data ?? payload;
}

export { API_BASE_URL };
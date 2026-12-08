const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1'
).replace(/\/$/, '');

/**
 * Shared API request helper using fetch and VITE_API_URL.
 * Attaches Bearer token when supplied and throws an Error with `.status` on non-2xx responses.
 */
export async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

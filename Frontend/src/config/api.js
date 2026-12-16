export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'
).replace(/\/+$/, '');

export function apiUrl(endpoint) {
  if (!endpoint) return API_BASE_URL;
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function authFetch(endpoint, options = {}) {
  const token = localStorage.getItem('edusync_token');
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Only set JSON content-type when body is not FormData
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(apiUrl(endpoint), {
    ...options,
    headers,
  });
}

export default API_BASE_URL;
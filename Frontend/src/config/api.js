const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082';

export const apiUrl = (path) => `${API_BASE_URL}${path}`;

export const getAuthToken = () => localStorage.getItem('edusync_token');

export const authFetch = (path, options = {}) => {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(apiUrl(path), {
    ...options,
    headers,
  });
};
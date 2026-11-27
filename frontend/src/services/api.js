import axios from 'axios';

const TOKEN_KEY = 'taskflow_token';
export const SESSION_EXPIRED_EVENT = 'taskflow:session-expired';

// Browser storage can be unavailable (some privacy modes), so fall back to memory.
let memoryToken = null;

export const tokenStorage = {
  key: TOKEN_KEY,
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return memoryToken;
    }
  },
  set(token) {
    memoryToken = token;
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* kept in memory only */
    }
  },
  clear() {
    memoryToken = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* nothing stored */
    }
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Generous timeout because free hosting plans can take a while to wake up
  timeout: 70000,
});

// Attach the token to every request
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server rejects the current token, sign the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = tokenStorage.get();
    const sentCurrentToken = token && error.config?.headers?.Authorization === `Bearer ${token}`;

    if (error.response?.status === 401 && sentCurrentToken) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED')
    return 'The server took too long to respond. Please try again.';
  return 'Could not reach the server. Check your connection and try again.';
}

// Turns the API's error list into { fieldName: message }
export function getFieldErrors(error) {
  const list = error.response?.data?.errors || [];
  return Object.fromEntries(list.map(({ field, message }) => [field, message]));
}

export default api;

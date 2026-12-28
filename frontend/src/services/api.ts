import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'findjob_token';

/**
 * Instance Axios centralisée pour toutes les requêtes vers le Backend FindJob.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Intercepteur de requête : avant chaque appel HTTP, si un jeton JWT est stocké,
 * il est automatiquement ajouté dans l'en-tête `Authorization`.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Extrait un message d'erreur lisible en français depuis une erreur Axios.
 */
export function extractApiError(error: unknown, fallback = 'Une erreur est survenue.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string> }
      | undefined;

    if (data?.errors) {
      const firstFieldError = Object.values(data.errors)[0];
      if (firstFieldError) return firstFieldError;
    }

    if (data?.message) {
      return data.message;
    }
  }

  return fallback;
}

export default api;

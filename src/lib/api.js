const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { signal, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal,
      ...options,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('No se pudo conectar con el servidor. Verifica que la API Express esté en ejecución.', 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error ?? `El servidor respondió con el código ${response.status}.`, response.status);
  }
  return data;
}

export const api = {
  health: (options) => request('/health', options),
  summary: (options) => request('/summary', options),
  charts: (options) => request('/charts', options),
  classifications: (options) => request('/classifications?limit=6', options),
  registerClassification: (payload) => request('/classifications', { method: 'POST', body: JSON.stringify(payload) }),
};

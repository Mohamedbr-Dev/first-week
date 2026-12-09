/** Where the accounts API lives. Set VITE_API_URL at build time for production. */
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '')

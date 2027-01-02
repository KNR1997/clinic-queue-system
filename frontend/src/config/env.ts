// Single typed access point for VITE_* variables. Defaults keep tests working without .env files.
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true',
  appTitle: import.meta.env.VITE_APP_TITLE ?? 'Admin Panel',
} as const

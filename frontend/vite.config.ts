/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Reads the "@/*" alias from tsconfig.app.json so it is defined in one place.
    tsconfigPaths: true,
  },
  server: {
    // Matches APP_URL in backend/.env, which is used for links in emails.
    host: '127.0.0.1',
    port: 5173,
    // The browser sees one site, so the session cookie works without extra setup.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Longer than asyncUtilTimeout in setup.ts, so a failure names the missing element. The first
    // test in each file also loads the page code.
    testTimeout: 20_000,
  },
})

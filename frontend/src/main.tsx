import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from '@/config/env'
import App from './App'
import './styles.css'

async function enableMocking() {
  if (!env.enableMock) return
  const { worker } = await import('./mocks/browser')
  // Only /api calls are mocked; everything else (Vite assets, HMR) passes through silently.
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})

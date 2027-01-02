import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** Answers requests in place of the real backend. */
export const server = setupServer(...handlers)

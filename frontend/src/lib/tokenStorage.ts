const TOKEN_KEY = 'admin.token'

type Listener = () => void
const unauthorizedListeners = new Set<Listener>()

// localStorage can throw (private mode, blocked storage), so every access is guarded.
export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* ignore */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
  /** Fired by the HTTP client on a 401 so the auth layer can log out. */
  onUnauthorized(listener: Listener) {
    unauthorizedListeners.add(listener)
    return () => {
      unauthorizedListeners.delete(listener)
    }
  },
  emitUnauthorized() {
    unauthorizedListeners.forEach((l) => l())
  },
}

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type UserRole = 'owner' | 'finder' | 'admin'
export type CurrentUser = { email: string; name: string; role: UserRole }
type AuthContextValue = {
  user: CurrentUser | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'traceback-user'
const ACCOUNTS_KEY = 'traceback-demo-accounts'
const API_TOKEN_KEY = 'traceback-api-token'
type MockAccount = CurrentUser & { salt: string; passwordHash: string }
const allowedDomains = (import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS ?? 'campus.edu,niat.edu')
  .split(',')
  .map((domain: string) => domain.trim().toLowerCase())
  .filter(Boolean)

function readUser(): CurrentUser | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const value: unknown = JSON.parse(stored)
    if (!value || typeof value !== 'object') return null
    const user = value as Partial<CurrentUser>
    if (typeof user.email !== 'string' || typeof user.name !== 'string') return null
    if (!['owner', 'finder', 'admin'].includes(user.role ?? '')) return null
    if (user.role === 'admin' && !localStorage.getItem(API_TOKEN_KEY)) return null
    return user as CurrentUser
  } catch {
    return null
  }
}

function validateCredentials(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const domain = normalizedEmail.split('@')[1]
  if (!domain || !allowedDomains.includes(domain)) {
    throw new Error('Use an approved campus email address.')
  }
  if (password.length < 8) throw new Error('Password must be at least 8 characters.')
  return normalizedEmail
}

function bytesToHex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function passwordHash(password: string, salt: string) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser crypto is required for local demo accounts.')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: new TextEncoder().encode(salt),
    iterations: 120_000,
    hash: 'SHA-256',
  }, key, 256)
  return bytesToHex(bits)
}

function readAccounts(): MockAccount[] {
  try {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (!stored) return []
    const accounts: unknown = JSON.parse(stored)
    if (!Array.isArray(accounts)) return []
    return accounts.filter((entry): entry is MockAccount =>
      !!entry && typeof entry.email === 'string' && typeof entry.name === 'string'
      && typeof entry.passwordHash === 'string' && typeof entry.salt === 'string'
      && ['owner', 'finder', 'admin'].includes(entry.role),
    )
  } catch {
    return []
  }
}

function sameHash(left: string, right: string) {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

function isBackendAuthResponse(value: unknown): value is {
  access_token: string
  user: CurrentUser
} {
  if (!value || typeof value !== 'object') return false
  const response = value as { access_token?: unknown; user?: unknown }
  if (typeof response.access_token !== 'string' || !response.user || typeof response.user !== 'object') return false
  const user = response.user as Partial<CurrentUser>
  return typeof user.email === 'string'
    && typeof user.name === 'string'
    && ['owner', 'finder', 'admin'].includes(user.role ?? '')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(readUser)
  const persist = (next: CurrentUser, accessToken?: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    if (accessToken) localStorage.setItem(API_TOKEN_KEY, accessToken)
    else localStorage.removeItem(API_TOKEN_KEY)
    setUser(next)
  }
  const value = useMemo<AuthContextValue>(() => ({
    user,
    async signIn(email, password) {
      const normalizedEmail = validateCredentials(email, password)
      const adminEmail = import.meta.env.VITE_MOCK_ADMIN_EMAIL?.trim().toLowerCase()
      if (adminEmail && normalizedEmail === adminEmail) {
        const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '')
        const response = await fetch(`${apiBase}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail, password }),
        })
        if (!response.ok) throw new Error('Administrator sign-in failed. Check the credentials and backend configuration.')
        const result: unknown = await response.json()
        if (!isBackendAuthResponse(result) || result.user.role !== 'admin') {
          throw new Error('Administrator sign-in returned an invalid account.')
        }
        persist(result.user, result.access_token)
        return
      }
      const existing = readAccounts().find((account) => account.email === normalizedEmail)
      if (!existing || !sameHash(existing.passwordHash, await passwordHash(password, existing.salt))) {
        throw new Error('Email or password is incorrect. Create a local mock account first.')
      }
      persist({ email: existing.email, name: existing.name, role: 'owner' })
    },
    async signUp(name, email, password) {
      const normalizedEmail = validateCredentials(email, password)
      if (!name.trim()) throw new Error('Enter your name to create an account.')
      const adminEmail = import.meta.env.VITE_MOCK_ADMIN_EMAIL?.trim().toLowerCase()
      if (adminEmail && normalizedEmail === adminEmail) {
        throw new Error('This email is reserved for the configured administrator.')
      }
      const accounts = readAccounts()
      if (accounts.some((account) => account.email === normalizedEmail)) {
        throw new Error('An account already exists for this email. Log in instead.')
      }
      const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
      const profile = { email: normalizedEmail, name: name.trim(), role: 'owner' as const }
      accounts.push({ ...profile, salt, passwordHash: await passwordHash(password, salt) })
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
      persist(profile)
    },
    signOut() {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(API_TOKEN_KEY)
      setUser(null)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

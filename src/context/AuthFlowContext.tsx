import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

export type AuthMethod = 'email' | 'phone'
export type WebsiteColorKey = 'purple' | 'charcoal' | 'orange' | 'red'
export type WebsiteFontKey = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist'

export interface WebsiteThemeTokens {
  key: WebsiteColorKey
  label: string
  hex: string
  hoverHex: string
  softBg: string
  gradientFrom: string
  gradientVia: string
  gradientTo: string
}

export const WEBSITE_THEMES: Record<WebsiteColorKey, WebsiteThemeTokens> = {
  purple: {
    key: 'purple',
    label: 'Purple',
    hex: '#5B2BF6',
    hoverHex: '#4C22D9',
    softBg: '#EDE9FE',
    gradientFrom: '#5B2BF6',
    gradientVia: '#381C8C',
    gradientTo: '#16112C',
  },
  charcoal: {
    key: 'charcoal',
    label: 'Charcoal',
    hex: '#17161C',
    hoverHex: '#292731',
    softBg: '#F1F0F4',
    gradientFrom: '#2E2E34',
    gradientVia: '#18181B',
    gradientTo: '#09090B',
  },
  orange: {
    key: 'orange',
    label: 'Orange',
    hex: '#F24E00',
    hoverHex: '#D94400',
    softBg: '#FFF1E6',
    gradientFrom: '#F24E00',
    gradientVia: '#9A3412',
    gradientTo: '#29120A',
  },
  red: {
    key: 'red',
    label: 'Red',
    hex: '#DC2626',
    hoverHex: '#B91C1C',
    softBg: '#FEE2E2',
    gradientFrom: '#DC2626',
    gradientVia: '#991B1B',
    gradientTo: '#2B0B0E',
  },
}

export interface CreatorProfile {
  firstName: string
  lastName: string
  username: string
  avatarUrl: string | null
  websiteColor: WebsiteColorKey
  websiteFont: WebsiteFontKey
  themeApplied: boolean
}

export type OnboardingStep = 'otp' | 'profile' | 'website-preview' | 'done'

export interface StoredAccount {
  identifier: string
  method: AuthMethod
  password?: string
  onboardingStep: OnboardingStep
  profile?: Partial<CreatorProfile>
}

interface AuthFlowContextValue {
  method: AuthMethod
  setMethod: (method: AuthMethod) => void
  identifier: string
  pendingIdentifier: string
  setIdentifier: (value: string) => void
  isExistingAccount: boolean
  setIsExistingAccount: (value: boolean) => void
  profile: CreatorProfile
  updateProfile: (patch: Partial<CreatorProfile>) => void
  clearProfileDraft: () => void
  applyWebsiteTheme: (color: WebsiteColorKey, font: WebsiteFontKey) => void
  activeDashboardTheme: WebsiteThemeTokens
  activeDashboardFont: string
  isAuthenticated: boolean
  setIsAuthenticated: (value: boolean) => void
  registerAccount: (email: string, password: string) => void
  ensurePhoneAccount: (phone: string) => void
  isRegisteredEmail: (email: string) => boolean
  verifyAccountPassword: (email: string, password: string) => boolean
  updateAccountPassword: (email: string, newPassword: string) => void
  advanceOnboardingStep: (
    identifier: string,
    step: OnboardingStep,
    profilePatch?: Partial<CreatorProfile>,
  ) => void
  getResumeRoute: (identifier: string) => string
  hydrateAccountSession: (identifier: string) => void
  claimUsername: (username: string) => void
  isUsernameTaken: (username: string) => boolean
  lastRoute: string
  setLastRoute: (path: string) => void
  logout: () => void
  resetAuthFlow: () => void
}

const STORAGE_KEY = 'creators_app_profile_v1'
const ACCOUNTS_STORAGE_KEY = 'creators_app_accounts_v1'
const USERNAMES_STORAGE_KEY = 'creators_app_usernames_v1'
const SESSION_STORAGE_KEY = 'creators_app_session_v1'
const PENDING_AUTH_STORAGE_KEY = 'creators_app_pending_auth_v1'
const LAST_ROUTE_STORAGE_KEY = 'creators_app_last_route_v1'
const SEEDED_TAKEN_USERNAMES = ['taken', 'admin']

function loadPendingIdentifier(): string {
  try {
    return window.sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function persistPendingIdentifier(value: string) {
  try {
    if (value) {
      window.sessionStorage.setItem(PENDING_AUTH_STORAGE_KEY, value)
    } else {
      window.sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function loadLastRoute(): string {
  try {
    const raw = window.localStorage.getItem(LAST_ROUTE_STORAGE_KEY)
    if (raw && raw.startsWith('/') && raw !== '/' && !raw.startsWith('/auth/')) {
      return raw
    }
    return '/bookings/intro'
  } catch {
    return '/bookings/intro'
  }
}

function persistLastRoute(path: string) {
  try {
    if (path && path.startsWith('/') && path !== '/' && !path.startsWith('/auth/')) {
      window.localStorage.setItem(LAST_ROUTE_STORAGE_KEY, path)
    } else if (!path) {
      window.localStorage.removeItem(LAST_ROUTE_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota errors
  }
}

function loadStoredSession(): { identifier: string; isAuthenticated: boolean } {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return { identifier: '', isAuthenticated: false }
    const parsed = JSON.parse(raw) as { identifier?: string; isAuthenticated?: boolean }
    return {
      identifier: typeof parsed.identifier === 'string' ? parsed.identifier : '',
      isAuthenticated: Boolean(parsed.isAuthenticated),
    }
  } catch {
    return { identifier: '', isAuthenticated: false }
  }
}

function persistSession(identifier: string, isAuthenticated: boolean) {
  try {
    if (isAuthenticated && identifier) {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ identifier, isAuthenticated: true }),
      )
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeAccountKey(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (trimmed.includes('@')) return trimmed.toLowerCase()
  const digits = trimmed.replace(/\D/g, '')
  return digits || trimmed.toLowerCase()
}

function stepToRoute(step: OnboardingStep): string {
  switch (step) {
    case 'otp':
      return '/auth/otp'
    case 'profile':
      return '/auth/profile'
    case 'website-preview':
      return '/auth/website-preview'
    case 'done':
      return '/bookings/intro'
  }
}

function loadStoredUsernames(): string[] {
  try {
    const raw = window.localStorage.getItem(USERNAMES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

function loadStoredAccounts(): Record<string, StoredAccount> {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return {}
    const result: Record<string, StoredAccount> = {}
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === 'string') {
        result[key] = {
          identifier: key,
          method: 'email',
          password: val,
          onboardingStep: 'otp',
        }
      } else if (val && typeof val === 'object') {
        const acct = val as Partial<StoredAccount>
        result[key] = {
          identifier: acct.identifier ?? key,
          method: acct.method ?? (key.includes('@') ? 'email' : 'phone'),
          password: acct.password,
          onboardingStep: acct.onboardingStep ?? 'otp',
          profile: acct.profile,
        }
      }
    }
    return result
  } catch {
    return {}
  }
}

function stripHeavyProfileFields(
  profile?: Partial<CreatorProfile>,
): Partial<CreatorProfile> | undefined {
  if (!profile) return undefined
  const { avatarUrl: _ignored, ...rest } = profile
  return rest
}

function persistAccounts(accounts: Record<string, StoredAccount>) {
  try {
    const lightweight: Record<string, StoredAccount> = {}
    for (const [key, acct] of Object.entries(accounts)) {
      lightweight[key] = {
        ...acct,
        profile: stripHeavyProfileFields(acct.profile),
      }
    }
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(lightweight))
  } catch {
    // Ignore storage quota errors
  }
}

const defaultProfile: CreatorProfile = {
  firstName: '',
  lastName: '',
  username: '',
  avatarUrl: null,
  websiteColor: 'purple',
  websiteFont: 'Geist',
  themeApplied: false,
}

function loadStoredProfile(): CreatorProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProfile
    const parsed = JSON.parse(raw) as Partial<CreatorProfile>
    return {
      ...defaultProfile,
      websiteColor: parsed.websiteColor ?? defaultProfile.websiteColor,
      websiteFont: parsed.websiteFont ?? defaultProfile.websiteFont,
      themeApplied: parsed.themeApplied ?? false,
    }
  } catch {
    return defaultProfile
  }
}

const AuthFlowContext = createContext<AuthFlowContextValue | null>(null)

export function AuthFlowProvider({ children }: { children: ReactNode }) {
  const [initialSession] = useState(loadStoredSession)
  const [registeredAccounts, setRegisteredAccounts] =
    useState<Record<string, StoredAccount>>(loadStoredAccounts)
  const [claimedUsernames, setClaimedUsernames] = useState<string[]>(loadStoredUsernames)

  const [method, setMethod] = useState<AuthMethod>('email')
  const [identifier, setIdentifierState] = useState(initialSession.identifier)
  const identifierRef = useRef(initialSession.identifier)
  const setIdentifier = (value: string) => {
    identifierRef.current = value
    setIdentifierState(value)
    persistPendingIdentifier(value)
  }
  const [isExistingAccount, setIsExistingAccount] = useState(false)
  const [profile, setProfile] = useState<CreatorProfile>(() => {
    const base = loadStoredProfile()
    const key = normalizeAccountKey(initialSession.identifier)
    const acct = key ? loadStoredAccounts()[key] : undefined
    return acct?.profile ? { ...base, ...acct.profile } : base
  })
  const [isAuthenticated, setIsAuthenticatedState] = useState(initialSession.isAuthenticated)
  const isAuthenticatedRef = useRef(initialSession.isAuthenticated)
  const [lastRoute, setLastRouteState] = useState<string>(loadLastRoute)

  const setIsAuthenticated = (value: boolean) => {
    isAuthenticatedRef.current = value
    if (value) {
      const activeId = identifierRef.current || loadPendingIdentifier() || 'aanya@example.com'
      identifierRef.current = activeId
      setIdentifierState(activeId)
      setIsAuthenticatedState(true)
      persistSession(activeId, true)
    } else {
      setIsAuthenticatedState(false)
      persistSession('', false)
    }
  }

  const setLastRoute = (path: string) => {
    if (!path || path === '/' || path.startsWith('/auth/')) return
    setLastRouteState(path)
    persistLastRoute(path)
  }

  useEffect(() => {
    if (isAuthenticated && identifier) {
      persistSession(identifier, true)
    }
  }, [identifier, isAuthenticated])

  // Sync login/logout, last route, accounts, and claimed usernames across browser tabs
  useEffect(() => {
    const syncFromStorage = () => {
      const next = loadStoredSession()
      setLastRouteState(loadLastRoute())
      setRegisteredAccounts(loadStoredAccounts())
      setClaimedUsernames(loadStoredUsernames())

      // Do not wipe in-progress unauthenticated auth drafts when window regains focus (e.g. OS file picker or alt-tab)
      if (!isAuthenticatedRef.current && !next.isAuthenticated) {
        return
      }

      isAuthenticatedRef.current = next.isAuthenticated
      identifierRef.current = next.identifier
      setIdentifierState(next.identifier)
      setIsAuthenticatedState(next.isAuthenticated)

      if (next.isAuthenticated && next.identifier) {
        const accounts = loadStoredAccounts()
        const acct = accounts[normalizeAccountKey(next.identifier)]
        if (acct?.profile) {
          setProfile((prev) => ({ ...prev, ...acct.profile }))
        }
      } else {
        setProfile((prev) => ({
          ...prev,
          firstName: '',
          lastName: '',
          username: '',
          avatarUrl: null,
        }))
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === null ||
        e.key === SESSION_STORAGE_KEY ||
        e.key === LAST_ROUTE_STORAGE_KEY ||
        e.key === ACCOUNTS_STORAGE_KEY ||
        e.key === USERNAMES_STORAGE_KEY
      ) {
        syncFromStorage()
      }
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromStorage()
      }
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', handleVisibilityOrFocus)
    document.addEventListener('visibilitychange', handleVisibilityOrFocus)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', handleVisibilityOrFocus)
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          websiteColor: profile.websiteColor,
          websiteFont: profile.websiteFont,
          themeApplied: profile.themeApplied,
        }),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [profile.websiteColor, profile.websiteFont, profile.themeApplied])

  const updateProfile = (patch: Partial<CreatorProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }))
  }

  const clearProfileDraft = () => {
    setProfile((prev) => ({
      ...prev,
      firstName: '',
      lastName: '',
      username: '',
      avatarUrl: null,
    }))
  }

  const applyWebsiteTheme = (color: WebsiteColorKey, font: WebsiteFontKey) => {
    setProfile((prev) => ({
      ...prev,
      websiteColor: color,
      websiteFont: font,
      themeApplied: true,
    }))
  }

  const registerAccount = (email: string, password: string) => {
    const key = normalizeAccountKey(email)
    if (!key) return
    setRegisteredAccounts((prev) => {
      const existing = prev[key]
      const next: Record<string, StoredAccount> = {
        ...prev,
        [key]: {
          identifier: key,
          method: 'email',
          password,
          onboardingStep: existing?.onboardingStep ?? 'otp',
          profile: existing?.profile,
        },
      }
      persistAccounts(next)
      return next
    })
  }

  const ensurePhoneAccount = (phone: string) => {
    const key = normalizeAccountKey(phone)
    if (!key) return
    setRegisteredAccounts((prev) => {
      if (prev[key]) return prev
      const next: Record<string, StoredAccount> = {
        ...prev,
        [key]: {
          identifier: key,
          method: 'phone',
          onboardingStep: 'otp',
        },
      }
      persistAccounts(next)
      return next
    })
  }

  const isRegisteredEmail = (email: string) => {
    const key = normalizeAccountKey(email)
    if (!key) return false
    if (Object.prototype.hasOwnProperty.call(registeredAccounts, key)) {
      return true
    }
    return key === 'aanya@example.com' || key.includes('existing') || key.includes('aanya')
  }

  const verifyAccountPassword = (email: string, password: string) => {
    const key = normalizeAccountKey(email)
    if (Object.prototype.hasOwnProperty.call(registeredAccounts, key)) {
      const stored = registeredAccounts[key]
      if (typeof stored.password === 'string') {
        return stored.password === password
      }
    }
    return password.toLowerCase() !== 'wrong' && password.length >= 6
  }

  const updateAccountPassword = (email: string, newPassword: string) => {
    const key = normalizeAccountKey(email)
    if (!key) return
    setRegisteredAccounts((prev) => {
      const existing = prev[key]
      const next: Record<string, StoredAccount> = {
        ...prev,
        [key]: {
          identifier: key,
          method: existing?.method ?? 'email',
          password: newPassword,
          onboardingStep: existing?.onboardingStep ?? 'done',
          profile: existing?.profile,
        },
      }
      persistAccounts(next)
      return next
    })
  }

  const advanceOnboardingStep = (
    rawIdentifier: string,
    step: OnboardingStep,
    profilePatch?: Partial<CreatorProfile>,
  ) => {
    const resolved = rawIdentifier || loadPendingIdentifier()
    const key = normalizeAccountKey(resolved)
    if (!key) return
    const safePatch = stripHeavyProfileFields(profilePatch)
    setRegisteredAccounts((prev) => {
      const existing = prev[key]
      const next: Record<string, StoredAccount> = {
        ...prev,
        [key]: {
          identifier: key,
          method: existing?.method ?? (key.includes('@') ? 'email' : 'phone'),
          password: existing?.password,
          onboardingStep: step,
          profile: safePatch ? { ...existing?.profile, ...safePatch } : existing?.profile,
        },
      }
      persistAccounts(next)
      return next
    })
    if (step === 'done') {
      persistPendingIdentifier('')
    }
  }

  const getResumeRoute = (rawIdentifier: string) => {
    const key = normalizeAccountKey(rawIdentifier)
    if (key && Object.prototype.hasOwnProperty.call(registeredAccounts, key)) {
      return stepToRoute(registeredAccounts[key].onboardingStep)
    }
    return '/bookings/intro'
  }

  const hydrateAccountSession = (rawIdentifier: string) => {
    const key = normalizeAccountKey(rawIdentifier)
    const acct = key ? registeredAccounts[key] : undefined
    if (acct?.profile) {
      setProfile((prev) => ({ ...prev, ...acct.profile }))
    } else {
      clearProfileDraft()
    }
  }

  const claimUsername = (username: string) => {
    const normalized = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
    if (!normalized) return
    setClaimedUsernames((prev) => {
      if (prev.includes(normalized)) return prev
      const next = [...prev, normalized]
      try {
        window.localStorage.setItem(USERNAMES_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage quota errors
      }
      return next
    })
  }

  const isUsernameTaken = (username: string) => {
    const normalized = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
    if (!normalized) return false
    return SEEDED_TAKEN_USERNAMES.includes(normalized) || claimedUsernames.includes(normalized)
  }

  const logout = () => {
    setMethod('email')
    identifierRef.current = ''
    setIdentifierState('')
    persistPendingIdentifier('')
    setIsExistingAccount(false)
    clearProfileDraft()
    isAuthenticatedRef.current = false
    setIsAuthenticatedState(false)
    setLastRouteState('/bookings/intro')
    persistSession('', false)
    persistLastRoute('')
  }

  const resetAuthFlow = () => {
    setMethod('email')
    identifierRef.current = ''
    setIdentifierState('')
    persistPendingIdentifier('')
    setIsExistingAccount(false)
    setProfile(defaultProfile)
    isAuthenticatedRef.current = false
    setIsAuthenticatedState(false)
    setLastRouteState('/bookings/intro')
    persistSession('', false)
    persistLastRoute('')
  }

  // Dashboard stays in Figma's canonical charcoal palette while 3g website color/font stay persisted for the public site preview
  const activeDashboardTheme = WEBSITE_THEMES.charcoal
  const activeDashboardFont = 'var(--font-family-base)'

  return (
    <AuthFlowContext.Provider
      value={{
        method,
        setMethod,
        identifier,
        pendingIdentifier: identifier || loadPendingIdentifier(),
        setIdentifier,
        isExistingAccount,
        setIsExistingAccount,
        profile,
        updateProfile,
        clearProfileDraft,
        applyWebsiteTheme,
        activeDashboardTheme,
        activeDashboardFont,
        isAuthenticated,
        setIsAuthenticated,
        registerAccount,
        ensurePhoneAccount,
        isRegisteredEmail,
        verifyAccountPassword,
        updateAccountPassword,
        advanceOnboardingStep,
        getResumeRoute,
        hydrateAccountSession,
        claimUsername,
        isUsernameTaken,
        lastRoute,
        setLastRoute,
        logout,
        resetAuthFlow,
      }}
    >
      {children}
    </AuthFlowContext.Provider>
  )
}

export function useAuthFlow() {
  const ctx = useContext(AuthFlowContext)
  if (!ctx) {
    throw new Error('useAuthFlow must be used within AuthFlowProvider')
  }
  return ctx
}

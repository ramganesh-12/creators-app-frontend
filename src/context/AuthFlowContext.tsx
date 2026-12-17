import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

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

interface AuthFlowContextValue {
  method: AuthMethod
  setMethod: (method: AuthMethod) => void
  identifier: string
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
  resetAuthFlow: () => void
}

const STORAGE_KEY = 'creators_app_profile_v1'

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
  const [method, setMethod] = useState<AuthMethod>('email')
  const [identifier, setIdentifier] = useState('')
  const [isExistingAccount, setIsExistingAccount] = useState(false)
  const [profile, setProfile] = useState<CreatorProfile>(loadStoredProfile)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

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

  const resetAuthFlow = () => {
    setMethod('email')
    setIdentifier('')
    setIsExistingAccount(false)
    setProfile(defaultProfile)
    setIsAuthenticated(false)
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

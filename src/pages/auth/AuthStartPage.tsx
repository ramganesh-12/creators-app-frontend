import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useAuthFlow } from '../../context/AuthFlowContext'
import {
  AppleIcon,
  AuthLogo,
  AuthPrimaryButton,
  AuthTextInput,
  GoogleIcon,
} from '../../components/auth/AuthPrimitives'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AuthStartPage() {
  const navigate = useNavigate()
  const {
    method,
    setMethod,
    identifier,
    setIdentifier,
    setIsExistingAccount,
    isRegisteredEmail,
    ensurePhoneAccount,
    setIsAuthenticated,
    clearProfileDraft,
  } = useAuthFlow()

  const [value, setValue] = useState(identifier)
  const [error, setError] = useState('')

  const trimmed = value.trim()
  const isEmpty = trimmed.length === 0

  const handleToggleMethod = () => {
    const next = method === 'email' ? 'phone' : 'email'
    setMethod(next)
    setValue('')
    setError('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (isEmpty) return

    if (method === 'email') {
      if (!EMAIL_REGEX.test(trimmed)) {
        setError('Please enter a valid email address.')
        return
      }
      setError('')
      setIdentifier(trimmed)

      const existing = isRegisteredEmail(trimmed)
      setIsExistingAccount(existing)
      if (!existing) {
        clearProfileDraft()
      }
      navigate(existing ? '/auth/password' : '/auth/create-password')
    } else {
      const digits = trimmed.replace(/\D/g, '')
      if (digits.length < 10) {
        setError('Please enter a valid mobile number.')
        return
      }
      setError('')
      setIdentifier(trimmed)
      setIsExistingAccount(false)
      ensurePhoneAccount(trimmed)
      clearProfileDraft()
      navigate('/auth/otp')
    }
  }

  const handleSocialLogin = () => {
    setIdentifier('aanya@example.com')
    setIsAuthenticated(true)
    navigate('/bookings/intro')
  }

  return (
    <div>
      {/* Section A: Header + Form */}
      <div className="px-7 pt-7 pb-6">
        <AuthLogo />

        <div className="mt-4 text-center">
          <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            Welcome to Creators.app
          </h1>
          <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-secondary)]">
            Please sign in or sign up below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5" noValidate>
          <div className="flex items-center justify-between gap-2 mb-2">
            <Label
              htmlFor="auth-identifier"
              className="text-[13px] leading-5 font-semibold text-[var(--text-primary)]"
            >
              {method === 'email' ? 'Email' : 'Mobile number'}
            </Label>
            <button
              type="button"
              onClick={handleToggleMethod}
              className="inline-flex items-center gap-1.5 text-[12.5px] leading-5 font-medium text-[#4F4C5B] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {method === 'email' ? (
                <>
                  <Smartphone className="w-[15px] h-[15px]" strokeWidth={1.8} />
                  <span>Use Mobile Number</span>
                </>
              ) : (
                <>
                  <Mail className="w-[15px] h-[15px]" strokeWidth={1.8} />
                  <span>Use Email</span>
                </>
              )}
            </button>
          </div>

          <AuthTextInput
            key={method}
            autoFocus
            id="auth-identifier"
            type={method === 'email' ? 'email' : 'tel'}
            autoComplete={method === 'email' ? 'email' : 'tel'}
            placeholder={method === 'email' ? 'you@email.com' : '+91 00000 00000'}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError('')
            }}
            error={error}
          />

          <div className="mt-5">
            <AuthPrimaryButton type="submit" disabled={isEmpty}>
              {method === 'email' ? 'Continue with Email' : 'Send Code'}
            </AuthPrimaryButton>
          </div>
        </form>
      </div>

      {/* Section B: Thin divider + Warm Off-White Social Buttons (Email mode only) */}
      {method === 'email' && (
        <>
          <Separator className="bg-[var(--border-subtle)]" />
          <div className="px-7 pt-5 pb-7 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSocialLogin}
              className="w-full h-[38px] px-4 rounded-[8px] bg-[var(--surface-warm-button)] border-[var(--border-default)] shadow-none hover:bg-[#F3F1EC] text-[13px] leading-5 font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <GoogleIcon />
              <span>Sign in with Google</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleSocialLogin}
              className="w-full h-[38px] px-4 rounded-[8px] bg-[var(--surface-warm-button)] border-[var(--border-default)] shadow-none hover:bg-[#F3F1EC] text-[13px] leading-5 font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <AppleIcon />
              <span>Sign in with Apple</span>
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

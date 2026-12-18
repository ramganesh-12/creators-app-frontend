import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useAuthFlow } from '../../context/AuthFlowContext'
import {
  AuthBackButton,
  AuthPasswordInput,
  AuthPrimaryButton,
  EmailPill,
} from '../../components/auth/AuthPrimitives'

export function AuthPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const passwordResetSuccess = Boolean(
    (location.state as { passwordResetSuccess?: boolean } | null)?.passwordResetSuccess,
  )
  const {
    pendingIdentifier,
    setIsAuthenticated,
    verifyAccountPassword,
    getResumeRoute,
    hydrateAccountSession,
  } = useAuthFlow()
  const email = pendingIdentifier || 'aanya@example.com'

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const isEmpty = password.length === 0

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (isEmpty) return

    if (!verifyAccountPassword(email, password)) {
      setError('Incorrect password. Try again or reset it.')
      return
    }

    setError('')
    hydrateAccountSession(email)
    const nextRoute = getResumeRoute(email)
    if (nextRoute === '/bookings/intro') {
      setIsAuthenticated(true)
    }
    navigate(nextRoute)
  }

  return (
    <div className="px-7 pt-7 pb-8">
      <AuthBackButton onClick={() => navigate('/auth/start')} />

      <div className="mt-4">
        <EmailPill email={email} onEdit={() => navigate('/auth/start')} />
      </div>

      <div className="mt-6">
        <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Enter your password
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
          Welcome back! Enter your password to continue.
        </p>
      </div>

      {passwordResetSuccess && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-[8px] bg-[#ECFDF3] border border-[#ABEFC6] px-3 py-2 text-[12px] font-medium text-[#067647]"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Password updated. Log in with your new password.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5" noValidate>
        <AuthPasswordInput
          autoFocus
          id="existing-password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (error) setError('')
          }}
          error={error}
        />

        <div className="mt-2.5 flex justify-end">
          <Link
            to="/auth/reset-password"
            className="text-[12.5px] leading-5 font-semibold text-[#17161C] hover:opacity-75 transition-opacity"
          >
            Forgot password?
          </Link>
        </div>

        <div className="mt-5">
          <AuthPrimaryButton type="submit" disabled={isEmpty}>
            Log In
          </AuthPrimaryButton>
        </div>
      </form>
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthFlow } from '../../context/AuthFlowContext'
import {
  AuthBackButton,
  AuthPasswordInput,
  AuthPrimaryButton,
  EmailPill,
} from '../../components/auth/AuthPrimitives'

function isStrongPassword(pw: string) {
  return (
    pw.length >= 8 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /[0-9]/.test(pw) &&
    /[^A-Za-z0-9]/.test(pw)
  )
}

export function AuthCreatePasswordPage() {
  const navigate = useNavigate()
  const { pendingIdentifier, registerAccount } = useAuthFlow()
  const email = pendingIdentifier || 'new.creator@example.com'

  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)

  const strong = isStrongPassword(password)
  const showWeakError = touched && password.length > 0 && !strong

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!strong) return
    registerAccount(email, password)
    navigate('/auth/otp')
  }

  return (
    <div className="px-7 pt-7 pb-8">
      <AuthBackButton onClick={() => navigate('/auth/start')} />

      <div className="mt-4">
        <EmailPill email={email} onEdit={() => navigate('/auth/start')} />
      </div>

      <div className="mt-6">
        <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Create a password
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
          You&apos;re creating a new Creators.app account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5" noValidate>
        <AuthPasswordInput
          autoFocus
          id="new-password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (!touched && e.target.value.length >= 6) {
              setTouched(true)
            }
          }}
          onBlur={() => {
            if (password.length > 0) setTouched(true)
          }}
          error={
            showWeakError
              ? 'Password must be 8+ characters and include an uppercase letter, a lowercase letter, a number, and a symbol.'
              : undefined
          }
        />

        {!showWeakError && (
          <p className="mt-2 text-[11.5px] leading-[17px] text-[#7A7687]">
            Use 8+ characters with an uppercase letter, lowercase letter, number &amp; symbol.
          </p>
        )}

        <div className="mt-5">
          <AuthPrimaryButton type="submit" disabled={!strong}>
            Create Account
          </AuthPrimaryButton>
        </div>
      </form>
    </div>
  )
}

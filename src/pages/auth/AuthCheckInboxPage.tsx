import { Link, useNavigate } from 'react-router-dom'
import { useAuthFlow } from '../../context/AuthFlowContext'
import { AuthBackButton, AuthPrimaryButton, EmailPill } from '../../components/auth/AuthPrimitives'

export function AuthCheckInboxPage() {
  const navigate = useNavigate()
  const { pendingIdentifier } = useAuthFlow()
  const email = pendingIdentifier || 'aanya@example.com'

  return (
    <div className="px-7 pt-7 pb-8">
      <AuthBackButton onClick={() => navigate('/auth/reset-password')} />

      <div className="mt-4">
        <EmailPill email={email} onEdit={() => navigate('/auth/start')} />
      </div>

      <div className="mt-6">
        <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Check your inbox
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
          We&apos;ve sent a password reset link to {email}.
        </p>
      </div>

      <div className="mt-6">
        <AuthPrimaryButton type="button" onClick={() => navigate('/auth/password')}>
          Back to Log In
        </AuthPrimaryButton>

        <div className="mt-5 flex items-center justify-between gap-3 text-[12.5px] leading-5">
          <Link
            to="/auth/reset-password"
            className="font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Didn&apos;t get it? Resend link
          </Link>
          <Link
            to="/auth/new-password"
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2 transition-colors"
          >
            Open reset link (demo)
          </Link>
        </div>
      </div>
    </div>
  )
}

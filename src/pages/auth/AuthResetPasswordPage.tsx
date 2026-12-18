import { useNavigate } from 'react-router-dom'
import { useAuthFlow } from '../../context/AuthFlowContext'
import { AuthBackButton, AuthPrimaryButton, EmailPill } from '../../components/auth/AuthPrimitives'

export function AuthResetPasswordPage() {
  const navigate = useNavigate()
  const { pendingIdentifier } = useAuthFlow()
  const email = pendingIdentifier || 'aanya@example.com'

  return (
    <div className="px-7 pt-7 pb-8">
      <AuthBackButton onClick={() => navigate('/auth/password')} />

      <div className="mt-4">
        <EmailPill email={email} onEdit={() => navigate('/auth/start')} />
      </div>

      <div className="mt-6">
        <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Reset your password
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-[var(--text-secondary)]">
          We&apos;ll send a reset link to the email above.
        </p>
      </div>

      <div className="mt-6">
        <AuthPrimaryButton type="button" onClick={() => navigate('/auth/check-inbox')}>
          Send Reset Link
        </AuthPrimaryButton>
      </div>
    </div>
  )
}

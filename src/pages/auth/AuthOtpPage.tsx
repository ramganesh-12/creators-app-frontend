import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { AlertTriangle } from 'lucide-react'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useAuthFlow } from '../../context/AuthFlowContext'
import { AuthBackButton, AuthPrimaryButton } from '../../components/auth/AuthPrimitives'

const OTP_LENGTH = 6

export function AuthOtpPage() {
  const navigate = useNavigate()
  const {
    pendingIdentifier,
    method,
    advanceOnboardingStep,
    getResumeRoute,
    hydrateAccountSession,
    setIsAuthenticated,
  } = useAuthFlow()
  const destination =
    pendingIdentifier || (method === 'phone' ? '+91 98765 43210' : 'new.creator@example.com')

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(30)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [secondsLeft])

  const isComplete = code.length === OTP_LENGTH

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!isComplete) return

    // Demo error trigger: "482916" (from Figma) or "000000" shows the Incorrect Code state
    if (code === '482916' || code === '000000') {
      setError("That code didn't match. Try again.")
      return
    }

    setError('')
    const resumeRoute = getResumeRoute(destination)
    if (method === 'phone' && resumeRoute !== '/auth/otp') {
      hydrateAccountSession(destination)
      if (resumeRoute === '/bookings/intro') {
        setIsAuthenticated(true)
      }
      navigate(resumeRoute)
      return
    }
    advanceOnboardingStep(destination, 'profile')
    navigate('/auth/profile')
  }

  const formattedTimer = `00:${String(secondsLeft).padStart(2, '0')}`

  return (
    <div className="px-7 sm:px-9 pt-8 pb-9">
      <AuthBackButton
        onClick={() => navigate(method === 'phone' ? '/auth/start' : '/auth/create-password')}
      />

      <div className="mt-6">
        <h1 className="text-[19px] leading-[26px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Enter verification code
        </h1>
        <p className="mt-1.5 text-[14.5px] leading-[22px] text-[var(--text-secondary)]">
          We sent a 6-digit code to {destination}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7" noValidate>
        {/* Official shadcn/ui InputOTP */}
        <InputOTP
          autoFocus
          maxLength={OTP_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          aria-label="Verification code"
          value={code}
          onChange={(val) => {
            setCode(val)
            if (error) setError('')
          }}
          containerClassName="w-full"
        >
          <InputOTPGroup className="w-full flex items-center justify-between gap-2 sm:gap-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={Boolean(error)}
                className={`h-[44px] w-[42px] sm:w-[46px] rounded-[8px] border text-[17px] font-medium shadow-none transition-colors first:rounded-[8px] last:rounded-[8px] ${
                  error
                    ? 'border-[var(--status-error-border)] text-[var(--status-error)]'
                    : 'border-[var(--border-default)] text-[var(--text-primary)] data-[active=true]:border-[var(--border-focus)] data-[active=true]:ring-0'
                }`}
              />
            ))}
          </InputOTPGroup>
        </InputOTP>

        {error && (
          <div className="mt-4 flex items-center gap-1.5 text-[12.5px] leading-[18px]">
            <AlertTriangle
              className="w-[14px] h-[14px] text-[#353241] shrink-0"
              strokeWidth={1.8}
            />
            <span className="text-[var(--status-error)]">{error}</span>
          </div>
        )}

        <div className="mt-7 text-center text-[12.5px] leading-5 text-[#7A7687]">
          Didn&apos;t get a code?{' '}
          {secondsLeft > 0 ? (
            <span className="font-medium text-[var(--text-primary)]">
              Resend in {formattedTimer}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(30)
                setError('')
              }}
              className="font-medium text-[var(--text-primary)] hover:opacity-75 cursor-pointer"
            >
              Resend code
            </button>
          )}
        </div>

        <div className="mt-7">
          <AuthPrimaryButton type="submit" disabled={!isComplete}>
            Verify
          </AuthPrimaryButton>
        </div>
      </form>
    </div>
  )
}

import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useAuthFlow } from '../context/AuthFlowContext'
import { LandingPageView } from '../pages/LandingPage'

const DISMISSIBLE_AUTH_ROUTES = new Set([
  '/auth',
  '/auth/start',
  '/auth/password',
  '/auth/reset-password',
  '/auth/check-inbox',
])

export function AuthLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, identifier, getResumeRoute, lastRoute } = useAuthFlow()
  const isStartStep = pathname === '/auth/start' || pathname === '/auth'
  const isProfileStep = pathname.startsWith('/auth/profile')
  const canDismiss = DISMISSIBLE_AUTH_ROUTES.has(pathname)

  useEffect(() => {
    if (!canDismiss) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate('/')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canDismiss, navigate])

  if (isAuthenticated && isStartStep) {
    const resume = getResumeRoute(identifier)
    return <Navigate to={resume === '/bookings/intro' ? lastRoute : resume} replace />
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4 py-10 bg-[#FAFAFA]">
      {/* Visible blurred Landing Page backdrop matching Figma 3a (light blur) & 3b–3f (soft Gaussian blur) */}
      <div
        aria-hidden="true"
        onClick={canDismiss ? () => navigate('/') : undefined}
        className={`select-none fixed inset-0 overflow-hidden ${
          canDismiss ? 'cursor-pointer' : 'pointer-events-none'
        }`}
      >
        <div
          className={`pointer-events-none w-full h-full origin-top scale-[0.94] -translate-y-4 ${
            isStartStep ? 'blur-[1.5px] opacity-60' : 'blur-[7px] opacity-80'
          }`}
        >
          <LandingPageView interactive={false} />
        </div>
        <div
          className={`pointer-events-none absolute inset-0 ${
            isStartStep ? 'bg-white/30' : 'bg-white/20'
          }`}
        />
      </div>

      {/* Centered floating Auth Card with Figma-matched proportions so headline & image block frame the card */}
      <div
        className={`relative z-10 mt-8 w-full bg-[var(--surface-raised)] border border-[#E6E5EB] shadow-[0_14px_40px_-8px_rgba(23,22,28,0.10)] overflow-hidden ${
          isProfileStep ? 'max-w-[380px] rounded-[16px]' : 'max-w-[432px] rounded-[18px]'
        }`}
      >
        {isStartStep && (
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Close sign in"
            className="absolute top-3.5 right-3.5 z-20 w-7 h-7 rounded-full flex items-center justify-center text-[#636070] hover:text-[#17161C] hover:bg-[#F3F2F6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <Outlet />
      </div>
    </div>
  )
}

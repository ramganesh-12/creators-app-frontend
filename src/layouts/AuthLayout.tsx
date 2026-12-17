import { Outlet, useLocation } from 'react-router-dom'
import { LandingPageView } from '../pages/LandingPage'

export function AuthLayout() {
  const { pathname } = useLocation()
  const isStartStep = pathname === '/auth/start' || pathname === '/auth'
  const isProfileStep = pathname.startsWith('/auth/profile')

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4 py-10 bg-[#FAFAFA]">
      {/* Visible blurred Landing Page backdrop matching Figma 3a (light blur) & 3b–3f (soft Gaussian blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden"
      >
        <div
          className={`w-full h-full origin-top scale-[0.94] -translate-y-4 ${
            isStartStep ? 'blur-[1.5px] opacity-60' : 'blur-[7px] opacity-80'
          }`}
        >
          <LandingPageView interactive={false} />
        </div>
        <div className={`absolute inset-0 ${isStartStep ? 'bg-white/30' : 'bg-white/20'}`} />
      </div>

      {/* Centered floating Auth Card with Figma-matched proportions so headline & image block frame the card */}
      <div
        className={`relative z-10 mt-8 w-full bg-[var(--surface-raised)] border border-[#E6E5EB] shadow-[0_14px_40px_-8px_rgba(23,22,28,0.10)] overflow-hidden ${
          isProfileStep ? 'max-w-[380px] rounded-[16px]' : 'max-w-[432px] rounded-[18px]'
        }`}
      >
        <Outlet />
      </div>
    </div>
  )
}

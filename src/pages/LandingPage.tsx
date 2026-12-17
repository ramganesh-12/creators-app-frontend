import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface NavActionProps {
  interactive: boolean
  to: string
  className: string
  children: ReactNode
}

function NavAction({ interactive, to, className, children }: NavActionProps) {
  return interactive ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <span className={className}>{children}</span>
  )
}

interface LandingPageViewProps {
  interactive?: boolean
}

export function LandingPageView({ interactive = true }: LandingPageViewProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#2B2B2B]">
      {/* Top Navigation */}
      <header className="w-full bg-[#F4F4F4]">
        <div className="max-w-[1440px] mx-auto px-6 h-[56px] flex items-center justify-between gap-6">
          {/* Solid gray rectangle logo placeholder */}
          <div className="w-[100px] h-[24px] bg-[#B8B8B8] shrink-0" />

          {/* Nav 1 - Nav 4 */}
          <nav className="hidden md:flex items-center gap-7 text-[12.5px] font-normal text-[#6B6B6B] -ml-24">
            <span className="cursor-pointer hover:text-[#222222]">Nav 1</span>
            <span className="cursor-pointer hover:text-[#222222]">Nav 2</span>
            <span className="cursor-pointer hover:text-[#222222]">Nav 3</span>
            <span className="cursor-pointer hover:text-[#222222]">Nav 4</span>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-5 shrink-0">
            <NavAction
              interactive={interactive}
              to="/auth/start"
              className="text-[12.5px] font-medium text-[#222222] hover:opacity-75 transition-opacity"
            >
              Sign In
            </NavAction>
            <NavAction
              interactive={interactive}
              to="/auth/start"
              className="inline-flex items-center justify-center px-4 h-[32px] rounded-[5px] bg-[#1A1A1A] text-white text-[12.5px] font-medium hover:bg-[#333333] transition-colors"
            >
              Join as a Creator
            </NavAction>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-[980px] mx-auto px-6 pt-20 pb-20 text-center">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#8E8E8E]">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="mt-3.5 text-[36px] sm:text-[44px] leading-[1.14] font-bold tracking-tight text-[#2B2B2B] max-w-[620px] mx-auto">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="mt-4 text-[14px] leading-[1.55] text-[#6E6E6E] max-w-[460px] mx-auto">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <NavAction
            interactive={interactive}
            to="/auth/start"
            className="inline-flex items-center justify-center px-5 h-[36px] rounded-[5px] bg-[#424242] text-white text-[12.5px] font-medium hover:bg-[#2F2F2F] transition-colors"
          >
            Get Started
          </NavAction>
          <NavAction
            interactive={interactive}
            to="/bookings/intro"
            className="inline-flex items-center justify-center px-5 h-[36px] rounded-[5px] bg-[#FFFFFF] text-[#333333] text-[12.5px] font-medium border border-[#CCCCCC] hover:bg-[#F5F5F5] transition-colors"
          >
            Learn More
          </NavAction>
        </div>

        {/* Sharp-cornered Image Placeholder Block matching Figma */}
        <div className="mt-9 w-full max-w-[920px] mx-auto h-[400px] bg-[#D4D4D4] flex items-center justify-center">
          <span className="text-[12px] font-normal uppercase tracking-[0.06em] text-[#7A7A7A]">
            IMAGE PLACEHOLDER
          </span>
        </div>
      </main>
    </div>
  )
}

export function LandingPage() {
  return <LandingPageView interactive />
}

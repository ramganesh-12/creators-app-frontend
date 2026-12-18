import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  BarChart2,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  LogOut,
  MessageSquare,
  SlidersHorizontal,
  Video,
  Wallet,
  X,
  Zap,
} from 'lucide-react'
import { useAuthFlow } from '../context/AuthFlowContext'
import { useBookings } from '../context/BookingsContext'

export function DashboardLayout() {
  const {
    identifier,
    profile,
    activeDashboardTheme,
    activeDashboardFont,
    isAuthenticated,
    setLastRoute,
    logout,
  } = useAuthFlow()
  const {
    kabirPhase,
    setKabirPhase,
    notificationMode,
    setNotificationMode,
    restoreDemoCalls,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    setPendingLeaveTarget,
  } = useBookings()
  const location = useLocation()
  const navigate = useNavigate()

  const wasAuthenticatedRef = useRef(isAuthenticated)

  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true
      if (location.pathname.startsWith('/bookings')) {
        setLastRoute(location.pathname)
      }
    } else if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, location.pathname, navigate, setLastRoute])

  const [demoOpen, setDemoOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [reminderToast, setReminderToast] = useState(false)

  const displayCreatorName =
    profile.firstName || profile.lastName
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : 'Karina Dang'
  const displayCreatorEmail = identifier || 'karinadang.design@gmail.com'
  const displayInitials =
    profile.firstName || profile.lastName
      ? `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase() || 'CR'
      : 'KD'

  const handleLogout = () => {
    setAccountMenuOpen(false)
    if (isAvailabilityRoute && hasUnsavedChanges) {
      setPendingLeaveTarget('__logout__')
      return
    }
    setHasUnsavedChanges(false)
    logout()
    navigate('/')
  }

  useEffect(() => {
    if (!reminderToast) return
    const timer = window.setTimeout(() => setReminderToast(false), 3500)
    return () => window.clearTimeout(timer)
  }, [reminderToast])

  const slug = profile.username || 'aanya'
  const isHomeRoute = location.pathname === '/bookings/home'
  const isAvailabilityRoute = location.pathname === '/bookings/availability'
  const isBookingsRoute = location.pathname.startsWith('/bookings') && !isHomeRoute

  const safeNavigate = (targetPath: string) => {
    if (isAvailabilityRoute && hasUnsavedChanges && targetPath !== location.pathname) {
      setPendingLeaveTarget(targetPath)
      return
    }
    navigate(targetPath)
  }

  const guardLeave = (targetPath: string) => (e: MouseEvent) => {
    if (isAvailabilityRoute && hasUnsavedChanges && targetPath !== location.pathname) {
      e.preventDefault()
      setPendingLeaveTarget(targetPath)
    }
  }

  // Sync theme color and font to document root so shadcn/Radix Portals (Dialog, Sheet, Popover, Select) inherit them
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--brand-accent', activeDashboardTheme.hex)
    root.style.setProperty('--brand-accent-hover', activeDashboardTheme.hoverHex)
    root.style.setProperty('--brand-accent-soft', activeDashboardTheme.softBg)
    root.style.setProperty('--primary', activeDashboardTheme.hex)
    root.style.setProperty('--ring', activeDashboardTheme.hex)
    document.body.style.fontFamily = activeDashboardFont

    return () => {
      root.style.removeProperty('--brand-accent')
      root.style.removeProperty('--brand-accent-hover')
      root.style.removeProperty('--brand-accent-soft')
      root.style.removeProperty('--primary')
      root.style.removeProperty('--ring')
      document.body.style.fontFamily = ''
    }
  }, [activeDashboardTheme, activeDashboardFont])

  const themeVars = {
    '--brand-accent': activeDashboardTheme.hex,
    '--brand-accent-hover': activeDashboardTheme.hoverHex,
    '--brand-accent-soft': activeDashboardTheme.softBg,
    fontFamily: activeDashboardFont,
  } as CSSProperties

  return (
    <div
      style={themeVars}
      className="h-screen overflow-hidden flex bg-[#FFFFFF] text-[var(--text-primary)]"
    >
      {/* Left Sidebar (~206px fixed to viewport height so Karina Dang stays pinned and visible) */}
      <aside className="w-[206px] h-screen shrink-0 bg-[#F7F7F9] border-r border-[#E5E5EA] flex flex-col justify-between px-2.5 py-3 select-none overflow-y-auto">
        <div>
          {/* Brand Lockup: themed rounded square + Creators.app */}
          <Link to="/" onClick={guardLeave('/')} className="flex items-center gap-2 px-1.5 py-0.5">
            <span className="w-[18px] h-[18px] rounded-[5px] bg-[var(--brand-accent)] shrink-0 transition-colors" />
            <span className="text-[13px] font-bold tracking-[-0.01em] text-[#17161C]">
              Creators.app
            </span>
          </Link>

          {/* YOUR WEBSITE Switcher */}
          <div className="mt-3">
            <p className="px-1.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
              YOUR WEBSITE
            </p>
            <Link
              to="/auth/website-preview"
              onClick={guardLeave('/auth/website-preview')}
              className="mt-1 flex items-center justify-between gap-2 px-2 py-1.5 rounded-[9px] bg-white border border-[#E5E5EA] hover:border-[#CFCED6] transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-[22px] h-[22px] rounded-full bg-[var(--brand-accent)] text-white text-[9.5px] font-semibold flex items-center justify-center shrink-0 transition-colors">
                  {displayInitials}
                </span>
                <span className="text-[11px] font-medium text-[#2B2836] truncate">
                  creators.app/{slug}
                </span>
              </div>
              <ChevronRight className="w-3 h-3 text-[#8A8696] shrink-0" />
            </Link>
          </div>

          {/* OVERVIEW */}
          <div className="mt-3">
            <p className="px-2 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
              OVERVIEW
            </p>
            <nav aria-label="Overview" className="mt-1 flex flex-col gap-0.5 text-[12px]">
              <NavLink
                to="/bookings/home"
                onClick={guardLeave('/bookings/home')}
                className={() =>
                  `flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] transition-colors ${
                    isHomeRoute
                      ? 'bg-white text-[#17161C] font-medium border border-[#E5E5EA] shadow-[0_1px_2px_rgba(20,19,25,0.03)]'
                      : 'text-[#3F3D4B] hover:bg-[#EFEFF3]'
                  }`
                }
              >
                <Home
                  className={`w-[13.5px] h-[13.5px] ${
                    isHomeRoute ? 'text-[var(--brand-accent)]' : 'text-[#5B5868]'
                  }`}
                  strokeWidth={isHomeRoute ? 1.9 : 1.7}
                />
                <span>Home</span>
              </NavLink>
              <NavLink
                to="/bookings/calls"
                onClick={guardLeave('/bookings/calls')}
                className={() =>
                  `flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] transition-colors ${
                    isBookingsRoute
                      ? 'bg-white text-[#17161C] font-medium border border-[#E5E5EA] shadow-[0_1px_2px_rgba(20,19,25,0.03)]'
                      : 'text-[#3F3D4B] hover:bg-[#EFEFF3]'
                  }`
                }
              >
                <Calendar
                  className={`w-[13.5px] h-[13.5px] transition-colors ${
                    isBookingsRoute ? 'text-[var(--brand-accent)]' : 'text-[#5B5868]'
                  }`}
                  strokeWidth={isBookingsRoute ? 1.9 : 1.7}
                />
                <span>Bookings</span>
              </NavLink>
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <MessageSquare className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>Messages</span>
              </span>
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <BarChart2 className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>Analytics</span>
              </span>
            </nav>
          </div>

          {/* MAIN */}
          <div className="mt-3">
            <p className="px-2 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
              MAIN
            </p>
            <nav aria-label="Main" className="mt-1 flex flex-col gap-0.5 text-[12px]">
              <span className="flex items-center justify-between px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <span className="flex items-center gap-2">
                  <Handshake className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                  <span>Brands &amp; Work</span>
                </span>
                <span className="w-4 h-4 rounded-full bg-[#E5484D] text-white text-[9.5px] font-semibold flex items-center justify-center">
                  3
                </span>
              </span>
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <Zap className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>DM Automation</span>
              </span>
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <CalendarClock className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>Scheduling Posts</span>
              </span>
            </nav>
          </div>

          {/* MORE */}
          <div className="mt-3">
            <p className="px-2 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
              MORE
            </p>
            <nav aria-label="More" className="mt-1 flex flex-col gap-0.5 text-[12px]">
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <Wallet className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>Wallet &amp; Earnings</span>
              </span>
              <span className="flex items-center gap-2 px-2.5 py-[5px] rounded-[7px] text-[#3F3D4B] hover:bg-[#EFEFF3] cursor-pointer">
                <BookOpen className="w-[13.5px] h-[13.5px] text-[#5B5868]" strokeWidth={1.7} />
                <span>Learn &amp; Earn</span>
              </span>
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Creator Profile Card with Logout Menu */}
        <div className="pt-2">
          <Popover open={accountMenuOpen} onOpenChange={setAccountMenuOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Account menu"
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[9px] bg-white border border-[#E5E5EA] hover:border-[#CFCED6] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#1C1B22] text-white text-[9.5px] font-semibold flex items-center justify-center shrink-0">
                    {displayInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#17161C] truncate">
                      {displayCreatorName}
                    </p>
                    <p className="text-[9.5px] text-[#636070] truncate">{displayCreatorEmail}</p>
                  </div>
                </div>
                <ChevronsUpDown className="w-3.5 h-3.5 text-[#8A8696] shrink-0" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              className="w-[186px] rounded-[11px] border-[#E5E5EA] p-1.5 shadow-lg"
            >
              <div className="px-2 py-1.5 border-b border-[#EFEFF3] mb-1">
                <p className="text-[11px] font-semibold text-[#17161C] truncate">
                  {displayCreatorName}
                </p>
                <p className="text-[10px] text-[#636070] truncate">{displayCreatorEmail}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12px] font-medium text-[#DC443A] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </aside>

      {/* Main Content Area (scrolls independently while sidebar stays fixed) */}
      <main className="flex-1 min-w-0 h-screen bg-[#FFFFFF] overflow-y-auto">
        <Outlet />
      </main>

      {/* Any page — Upcoming call notification (30 min before) */}
      {notificationMode === 'upcoming_30m' && (
        <div
          role="status"
          className="fixed top-4 right-5 z-50 w-[356px] rounded-[14px] bg-white border border-[#E6E5EB] shadow-[0_16px_44px_-10px_rgba(20,19,25,0.18)] p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <Avatar className="w-8 h-8 shrink-0 mt-0.5">
              <AvatarImage src="/avatars/kabir.png" alt="Kabir Singh" className="object-cover" />
              <AvatarFallback>K</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
                  STARTS IN 30 MIN
                </span>
                <button
                  type="button"
                  onClick={() => setNotificationMode('none')}
                  aria-label="Close notification"
                  className="text-[#636070] hover:text-[#17161C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-[13px] leading-5 font-semibold text-[#17161C]">
                Your call with Kabir starts in 30 min
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#686475]">Kabir Singh · Video · 30 min</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setNotificationMode('none')
                setReminderToast(true)
              }}
              className="h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Remind me in 5 min
            </Button>
            <Button
              type="button"
              onClick={() => {
                setKabirPhase('scheduled')
                setNotificationMode('none')
                safeNavigate('/bookings/calls')
              }}
              className="h-8 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
            >
              <span>View call</span>
            </Button>
          </div>
        </div>
      )}

      {/* C51: Any page — Upcoming call notification (10 min before) with full-width 2-col actions */}
      {notificationMode === 'upcoming_10m' && (
        <div
          role="status"
          className="fixed top-4 right-5 z-50 w-[356px] rounded-[14px] bg-white border border-[#E6E5EB] shadow-[0_16px_44px_-10px_rgba(20,19,25,0.18)] p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <Avatar className="w-8 h-8 shrink-0 mt-0.5">
              <AvatarImage src="/avatars/kabir.png" alt="Kabir Singh" className="object-cover" />
              <AvatarFallback>K</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#636070]">
                  STARTS IN 10 MIN
                </span>
                <button
                  type="button"
                  onClick={() => setNotificationMode('none')}
                  aria-label="Close notification"
                  className="text-[#636070] hover:text-[#17161C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-[13px] leading-5 font-semibold text-[#17161C]">
                Your call with Kabir is coming up
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#686475]">Kabir Singh · Video · 30 min</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setNotificationMode('none')
                setReminderToast(true)
              }}
              className="h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Remind me in 5 min
            </Button>
            <Button
              type="button"
              onClick={() => {
                setKabirPhase('join_window')
                setNotificationMode('none')
                safeNavigate('/bookings/calls')
              }}
              className="h-8 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Open lobby</span>
            </Button>
          </div>
        </div>
      )}

      {/* C51b: Any page — Call started notification with full-width 2-col actions */}
      {notificationMode === 'call_started' && (
        <div
          role="alert"
          className="fixed top-4 right-5 z-50 w-[356px] rounded-[14px] bg-white border border-[#E6E5EB] shadow-[0_16px_44px_-10px_rgba(20,19,25,0.18)] p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <Avatar className="w-8 h-8 shrink-0 mt-0.5">
              <AvatarImage src="/avatars/kabir.png" alt="Kabir Singh" className="object-cover" />
              <AvatarFallback>K</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#DC443A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC443A]" />
                  LIVE NOW
                </span>
                <button
                  type="button"
                  onClick={() => setNotificationMode('none')}
                  aria-label="Close notification"
                  className="text-[#636070] hover:text-[#17161C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-[13px] leading-5 font-semibold text-[#17161C]">
                Kabir is waiting — your call has started
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#686475]">Kabir Singh · Video · 30 min</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNotificationMode('none')}
              className="h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Dismiss
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setKabirPhase('live')
                setNotificationMode('none')
                safeNavigate('/bookings/calls')
              }}
              className="h-8 rounded-[8px] bg-[#DC443A] text-white text-[12px] font-semibold hover:bg-[#C6362D] shadow-none cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join now</span>
            </Button>
          </div>
        </div>
      )}

      {/* Any page — Creator is late (ongoing live session) notification */}
      {notificationMode === 'creator_late' && (
        <div
          role="alert"
          className="fixed top-4 right-5 z-50 w-[356px] rounded-[14px] bg-white border border-[#F5C2C0] shadow-[0_16px_44px_-10px_rgba(20,19,25,0.20)] p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <Avatar className="w-8 h-8 shrink-0 mt-0.5">
              <AvatarImage src="/avatars/kabir.png" alt="Kabir Singh" className="object-cover" />
              <AvatarFallback>K</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#DC443A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC443A]" />
                  STARTED 2 MIN AGO
                </span>
                <button
                  type="button"
                  onClick={() => setNotificationMode('none')}
                  aria-label="Close notification"
                  className="text-[#636070] hover:text-[#17161C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-[13px] leading-5 font-semibold text-[#17161C]">
                You&apos;re late — Kabir is waiting in the call
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#686475]">
                Ongoing live session · Video · 30 min
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNotificationMode('none')}
              className="h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Dismiss
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setKabirPhase('live')
                setNotificationMode('none')
                safeNavigate('/bookings/calls')
              }}
              className="h-8 rounded-[8px] bg-[#DC443A] text-white text-[12px] font-semibold hover:bg-[#C6362D] shadow-none cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join now</span>
            </Button>
          </div>
        </div>
      )}

      {reminderToast && (
        <div
          role="status"
          onClick={() => setReminderToast(false)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-[10px] bg-[#17161C] text-white text-[12.5px] font-medium whitespace-nowrap shadow-[0_10px_28px_rgba(23,22,28,0.22),0_4px_10px_rgba(23,22,28,0.12)] cursor-pointer"
        >
          Reminder set · We&apos;ll notify you 5 min before the call
        </div>
      )}

      {/* Subtle Collapsible Reviewer State Switcher (positioned in main canvas so it never overlaps sidebar) */}
      <div className="fixed bottom-4 left-[220px] z-40">
        {demoOpen ? (
          <div className="w-[228px] rounded-xl bg-[#17161C] text-white p-3 shadow-xl border border-white/10 text-[12px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white/90">Preview States</span>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => safeNavigate('/bookings/intro')}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-left cursor-pointer"
              >
                C0 Intro
              </button>
              <button
                type="button"
                onClick={() => safeNavigate('/bookings/calls')}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-left cursor-pointer"
              >
                C1 Calls
              </button>
              <button
                type="button"
                onClick={() => {
                  setKabirPhase('scheduled')
                  safeNavigate('/bookings/calls')
                }}
                className={`px-2 py-1.5 rounded-lg text-left cursor-pointer ${
                  kabirPhase === 'scheduled'
                    ? 'bg-white text-[#17161C] font-semibold'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                2h 15m
              </button>
              <button
                type="button"
                onClick={() => {
                  setKabirPhase('join_window')
                  safeNavigate('/bookings/calls')
                }}
                className={`px-2 py-1.5 rounded-lg text-left cursor-pointer ${
                  kabirPhase === 'join_window'
                    ? 'bg-white text-[#17161C] font-semibold'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                C48 · 8 min
              </button>
              <button
                type="button"
                onClick={() => {
                  setKabirPhase('live')
                  safeNavigate('/bookings/calls')
                }}
                className={`px-2 py-1.5 rounded-lg text-left cursor-pointer ${
                  kabirPhase === 'live'
                    ? 'bg-[#DC443A] text-white font-semibold'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                C50 · Live
              </button>
              <button
                type="button"
                onClick={restoreDemoCalls}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-left cursor-pointer"
              >
                Reset calls
              </button>
            </div>
            <div className="pt-1 border-t border-white/10 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setNotificationMode('upcoming_30m')}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                30m alert
              </button>
              <button
                type="button"
                onClick={() => setNotificationMode('upcoming_10m')}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                C51 · 10m
              </button>
              <button
                type="button"
                onClick={() => setNotificationMode('call_started')}
                className="px-2 py-1.5 rounded-lg bg-[#DC443A]/85 hover:bg-[#DC443A] cursor-pointer"
              >
                C51b · Live
              </button>
              <button
                type="button"
                onClick={() => setNotificationMode('creator_late')}
                className="px-2 py-1.5 rounded-lg bg-[#DC443A]/85 hover:bg-[#DC443A] cursor-pointer"
              >
                Late alert
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#17161C]/90 text-white text-[11px] font-medium shadow-md hover:bg-[#17161C] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            States
          </button>
        )}
      </div>
    </div>
  )
}

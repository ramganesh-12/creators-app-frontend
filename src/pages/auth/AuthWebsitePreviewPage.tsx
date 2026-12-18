import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  ChevronDown,
  CreditCard,
  Image as ImageIcon,
  Link2,
  Pin,
  Send,
} from 'lucide-react'
import {
  useAuthFlow,
  type WebsiteColorKey,
  type WebsiteFontKey,
} from '../../context/AuthFlowContext'

const COLOR_OPTIONS: Array<{
  key: WebsiteColorKey
  label: string
  hex: string
  softTint: string
  gradientFrom: string
  gradientVia: string
  gradientTo: string
}> = [
  {
    key: 'purple',
    label: 'Purple',
    hex: '#5B2BF6',
    softTint: '#F1EEFD',
    gradientFrom: '#5B2BF6',
    gradientVia: '#381C8C',
    gradientTo: '#16112C',
  },
  {
    key: 'charcoal',
    label: 'Charcoal',
    hex: '#000000',
    softTint: '#EFEFF3',
    gradientFrom: '#2E2E34',
    gradientVia: '#18181B',
    gradientTo: '#09090B',
  },
  {
    key: 'orange',
    label: 'Orange',
    hex: '#F24E00',
    softTint: '#FFF1E6',
    gradientFrom: '#F24E00',
    gradientVia: '#9A3412',
    gradientTo: '#29120A',
  },
  {
    key: 'red',
    label: 'Red',
    hex: '#DC2626',
    softTint: '#FEE2E2',
    gradientFrom: '#DC2626',
    gradientVia: '#991B1B',
    gradientTo: '#2B0B0E',
  },
]

const FONT_OPTIONS: WebsiteFontKey[] = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']
const PREVIEW_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700&display=swap'
const HIGHLIGHTS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips']

export function AuthWebsitePreviewPage() {
  const navigate = useNavigate()
  const {
    pendingIdentifier,
    profile,
    updateProfile,
    applyWebsiteTheme,
    advanceOnboardingStep,
    isAuthenticated,
    setIsAuthenticated,
    lastRoute,
  } = useAuthFlow()

  const wasAuthenticatedRef = useRef(isAuthenticated)
  const returnTarget = isAuthenticated ? lastRoute : '/bookings/intro'

  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true
    } else if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (document.getElementById('preview-extra-fonts')) return
    const link = document.createElement('link')
    link.id = 'preview-extra-fonts'
    link.rel = 'stylesheet'
    link.href = PREVIEW_FONTS_HREF
    document.head.appendChild(link)
  }, [])

  const [selectedColor, setSelectedColor] = useState<WebsiteColorKey>(profile.websiteColor)
  const [selectedFont, setSelectedFont] = useState<WebsiteFontKey>(profile.websiteFont)
  const [feedFilter, setFeedFilter] = useState<'All' | 'Members Only' | 'Public'>('All')

  const activeColor = COLOR_OPTIONS.find((c) => c.key === selectedColor) ?? COLOR_OPTIONS[0]

  const displayName =
    profile.firstName || profile.lastName
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : 'Maya Chen'
  const slug = profile.username || 'aanya'

  const handleColorSelect = (key: WebsiteColorKey) => {
    setSelectedColor(key)
    updateProfile({ websiteColor: key })
  }

  const handleFontSelect = (font: WebsiteFontKey) => {
    setSelectedFont(font)
    updateProfile({ websiteFont: font })
  }

  const completeWithTheme = () => {
    applyWebsiteTheme(selectedColor, selectedFont)
    advanceOnboardingStep(pendingIdentifier, 'done', {
      websiteColor: selectedColor,
      websiteFont: selectedFont,
      themeApplied: true,
    })
    setIsAuthenticated(true)
    navigate(returnTarget)
  }

  const skipToDashboard = () => {
    advanceOnboardingStep(pendingIdentifier, 'done')
    setIsAuthenticated(true)
    navigate(returnTarget)
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[var(--text-primary)]">
      <div className="max-w-[1040px] mx-auto px-5 py-4">
        {/* Centered Header */}
        <header className="text-center max-w-2xl mx-auto">
          <h1 className="text-[20px] sm:text-[22px] leading-tight font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            Here&apos;s your website
          </h1>
          <p className="mt-1 text-[12px] leading-4 text-[var(--text-secondary)]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Main 2-Column Split matching Figma ~62% Preview / ~38% Controls */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.64fr_1fr] gap-4 items-stretch">
          {/* Left: Browser Mockup */}
          <div className="flex flex-col">
            <div className="rounded-[12px] border border-[#E5E3DC] bg-white shadow-[0_14px_40px_-14px_rgba(23,22,28,0.10)] overflow-hidden">
              {/* Warm Beige Browser Chrome with left-aligned URL pill */}
              <div className="h-[32px] px-3.5 bg-[#EFECE6] flex items-center gap-2.5">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#C8C5BE]" />
                  <span className="w-2 h-2 rounded-full bg-[#C8C5BE]" />
                  <span className="w-2 h-2 rounded-full bg-[#C8C5BE]" />
                </div>
                <div className="px-3 py-0.5 rounded-full bg-white text-[10px] font-medium text-[#6F6C77]">
                  creators.app/{slug}
                </div>
              </div>

              {/* Preview Inner Content with Dynamic Font */}
              <div
                style={{ fontFamily: `"${selectedFont}", Geist, Inter, sans-serif` }}
                className="bg-white relative"
              >
                {/* Right scrollbar thumb matching Figma */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute right-1 top-1.5 w-[4px] h-[44px] rounded-full bg-[#6F6C77]/65"
                />

                {/* Preview Top Nav */}
                <div className="px-4 h-[38px] border-b border-[#F2F1F5] flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-[#17161C] border-b-[1.5px] border-[#17161C] pb-0.5">
                      Home
                    </span>
                    <span className="text-[#6F6C77] font-medium">Exclusive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#2B2836] font-semibold">Log In</span>
                    <span
                      style={{ backgroundColor: activeColor.hex }}
                      className="px-3 py-1 rounded-[5px] text-white font-semibold"
                    >
                      Join
                    </span>
                    <span
                      style={{ backgroundColor: activeColor.softTint }}
                      className="w-6 h-6 rounded-[5px] flex items-center justify-center"
                    >
                      <Send className="w-3 h-3" style={{ color: activeColor.hex }} />
                    </span>
                  </div>
                </div>

                {/* 3-Column Storefront Preview — Exact Reference Proportions */}
                <div className="px-4 py-3.5 grid grid-cols-1 md:grid-cols-[27%_1fr_24%] gap-3 bg-white">
                  {/* Col 1: Profile Card + Highlights */}
                  <div className="flex flex-col gap-2.5 min-w-0">
                    <div className="rounded-[10px] bg-[#F4F3F0] overflow-hidden pb-3">
                      {/* Sunset Yoga Cover Image */}
                      <div className="relative h-[142px] w-full overflow-hidden bg-[#231F2C]">
                        <img
                          src="/avatars/maya-cover.jpg"
                          alt="Maya Chen cover"
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/35 to-transparent" />
                      </div>

                      {/* Centered overlapping circular avatar */}
                      <div className="px-2.5 -mt-6 relative z-10 text-center">
                        <div
                          style={{ borderColor: activeColor.hex }}
                          className="w-[44px] h-[44px] rounded-full border-2 mx-auto overflow-hidden bg-[#2B2836] shadow-sm"
                        >
                          <img
                            src={profile.avatarUrl || '/avatars/maya.png'}
                            alt={displayName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="mt-1.5 flex items-center justify-center gap-1">
                          <span className="text-[11px] font-bold text-[#17161C]">
                            {displayName}
                          </span>
                          <BadgeCheck className="w-2.5 h-2.5 text-[#7A7687] shrink-0" />
                        </div>

                        <p className="mt-1 text-[8px] leading-[11.5px] text-[#686475]">
                          Yoga teacher &amp; wellness coach · slow living advocate. Sharing
                          what&apos;s helping me build a life that feels good, one mindful step at a
                          time{' '}
                          <span style={{ color: activeColor.hex }} className="font-semibold">
                            see more
                          </span>
                        </p>

                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          <span
                            style={{ backgroundColor: activeColor.hex }}
                            className="py-1 px-1 rounded-[5px] text-[8.5px] font-semibold text-white text-center"
                          >
                            Send Enquiry
                          </span>
                          <span className="inline-flex items-center justify-center gap-0.5 py-1 px-1 rounded-[5px] bg-white border border-[#E5E3DC] text-[8.5px] font-semibold text-[#17161C]">
                            Connect
                            <ChevronDown className="w-2 h-2" />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Highlights Card — 5 full items + 6th peeking cleanly like Figma */}
                    <div className="rounded-[10px] bg-[#F4F3F0] p-2.5 overflow-hidden">
                      <p className="text-[9.5px] font-bold text-[#17161C]">Highlights</p>
                      <div className="mt-1.5 flex items-start gap-1.5">
                        {HIGHLIGHTS.map((item) => (
                          <div
                            key={item}
                            className="w-[24px] shrink-0 flex flex-col items-center gap-1"
                          >
                            <span className="w-[24px] h-[24px] rounded-[5px] figma-checker-circle" />
                            <span className="text-[6px] text-[#6F6C77] leading-none">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Col 2: Feed — Taller Square Photo Grids, No Divider Lines */}
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {(['All', 'Members Only', 'Public'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setFeedFilter(tab)}
                          className={`px-2 py-0.5 rounded-full text-[8.5px] font-semibold transition-colors cursor-pointer ${
                            feedFilter === tab
                              ? 'bg-[#17161C] text-white'
                              : 'bg-white border border-[#E5E3DC] text-[#6F6C77]'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div>
                      <p className="text-[9px] font-bold text-[#17161C]">Recent</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[7.5px] text-[#8A8696]">
                        <Pin className="w-2 h-2" />
                        <span>Pinned</span>
                        <span className="ml-0.5">1h ago</span>
                      </p>

                      {/* Asymmetric Square-Proportioned Photo Grid with +3 Dark Tile */}
                      <div className="mt-1.5 grid grid-cols-12 gap-[2px] h-[126px] rounded-[8px] overflow-hidden">
                        <div className="col-span-7 bg-[#CBCAC7] flex items-center justify-center">
                          <ImageIcon className="w-3.5 h-3.5 text-[#5A5956]" strokeWidth={1.5} />
                        </div>
                        <div className="col-span-5 grid grid-cols-2 grid-rows-2 gap-[2px]">
                          <div className="bg-[#CBCAC7] flex items-center justify-center">
                            <ImageIcon className="w-2.5 h-2.5 text-[#5A5956]" strokeWidth={1.5} />
                          </div>
                          <div className="bg-[#CBCAC7] flex items-center justify-center">
                            <ImageIcon className="w-2.5 h-2.5 text-[#5A5956]" strokeWidth={1.5} />
                          </div>
                          <div className="bg-[#CBCAC7] flex items-center justify-center">
                            <ImageIcon className="w-2.5 h-2.5 text-[#5A5956]" strokeWidth={1.5} />
                          </div>
                          <div className="bg-[#4D4C4A] text-white text-[11px] font-semibold flex items-center justify-center">
                            +3
                          </div>
                        </div>
                      </div>
                      <p className="mt-1.5 text-[8.5px] font-medium text-[#2B2836]">
                        Sunday market haul + what&apos;s in my studio bag this week
                      </p>
                    </div>

                    <div className="pt-0.5">
                      <p className="text-[7.5px] text-[#8A8696]">2h ago</p>
                      <p className="mt-0.5 text-[8.5px] leading-[12px] text-[#2B2836]">
                        Three things I wish someone told me before my first year of teaching yoga:
                        your body will not look like your students&apos; bodies, rest is a practice
                        not a reward, and the...
                      </p>
                      <p className="mt-0.5 text-[8px] font-bold text-[#17161C]">see more</p>
                    </div>

                    <div className="pt-0.5">
                      <p className="text-[7.5px] text-[#8A8696]">5h ago</p>
                      <div className="mt-1 grid grid-cols-12 gap-[2px] h-[126px] rounded-[8px] overflow-hidden">
                        <div className="col-span-7 bg-[#CBCAC7] flex items-center justify-center">
                          <ImageIcon className="w-3.5 h-3.5 text-[#5A5956]" strokeWidth={1.5} />
                        </div>
                        <div className="col-span-5 grid grid-rows-2 gap-[2px]">
                          <div className="bg-[#CBCAC7] flex items-center justify-center">
                            <ImageIcon className="w-3 h-3 text-[#5A5956]" strokeWidth={1.5} />
                          </div>
                          <div className="bg-[#CBCAC7] flex items-center justify-center">
                            <ImageIcon className="w-3 h-3 text-[#5A5956]" strokeWidth={1.5} />
                          </div>
                        </div>
                      </div>
                      <p className="mt-1 text-[8.5px] font-medium text-[#2B2836]">Studio shoot</p>
                      <p className="mt-0.5 text-[7px] text-[#8A8696]">18h ago</p>
                    </div>
                  </div>

                  {/* Col 3: Upcoming Event Card + Subscriptions */}
                  <div className="flex flex-col gap-2.5 min-w-0">
                    <div>
                      <div
                        style={{
                          background: `linear-gradient(155deg, ${activeColor.gradientFrom} 0%, ${activeColor.gradientVia} 48%, ${activeColor.gradientTo} 100%)`,
                        }}
                        className="relative overflow-hidden rounded-[10px] p-2.5 text-white min-h-[118px] flex flex-col justify-between"
                      >
                        {/* Subtle ambient circle matching Figma */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/10"
                        />

                        <span className="relative z-10 inline-flex items-center gap-1 self-start text-[6.5px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-full bg-white/15">
                          <span className="w-1 h-1 rounded-full bg-white/80" />
                          UPCOMING EVENT
                        </span>

                        <div className="relative z-10 mt-3.5">
                          <p className="text-[9.5px] leading-[12.5px] font-bold">
                            Live Q&amp;A: Building a Slow Morning Routine
                          </p>
                          <p className="mt-1 text-[7.5px] text-white/75">
                            Thu, Oct 24 · 7:00 PM IST
                          </p>
                          <span className="mt-2 inline-block px-2 py-0.5 rounded-[4px] bg-white text-[#17161C] text-[8px] font-semibold">
                            Set Reminder
                          </span>
                        </div>
                      </div>
                      {/* Carousel indicator dots */}
                      <div className="mt-1.5 flex items-center justify-center gap-1">
                        <span className="w-2.5 h-1 rounded-full bg-[#17161C]" />
                        <span className="w-1 h-1 rounded-full bg-[#D6D4DC]" />
                        <span className="w-1 h-1 rounded-full bg-[#D6D4DC]" />
                      </div>
                    </div>

                    {/* Subscriptions */}
                    <div>
                      <div className="flex items-center justify-between text-[9.5px]">
                        <span className="font-bold text-[#17161C]">Subscriptions</span>
                        <span className="text-[8px] font-medium text-[#6F6C77]">View all ›</span>
                      </div>

                      <div className="mt-1.5 space-y-2">
                        <div className="p-2 rounded-[9px] bg-[#F1EFEA]">
                          <p className="text-[9px] font-bold text-[#17161C]">Community</p>
                          <p className="mt-0.5 text-[10.5px] font-bold text-[#17161C]">
                            ₹199{' '}
                            <span className="text-[7.5px] font-normal text-[#7A7687]">/mo</span>
                          </p>
                          <p className="mt-0.5 text-[7.5px] text-[#7A7687]">
                            Community posts &amp; Lives
                          </p>
                          <div
                            style={{ backgroundColor: activeColor.hex }}
                            className="mt-1.5 w-full py-1 rounded-[4px] text-[8.5px] font-semibold text-white text-center"
                          >
                            Subscribe
                          </div>
                        </div>

                        <div className="p-2 rounded-[9px] bg-[#F1EFEA]">
                          <p className="text-[9px] font-bold text-[#17161C]">Inner Circle</p>
                          <p className="mt-0.5 text-[10.5px] font-bold text-[#17161C]">
                            ₹599{' '}
                            <span className="text-[7.5px] font-normal text-[#7A7687]">/mo</span>
                          </p>
                          <p className="mt-0.5 text-[7.5px] text-[#7A7687]">
                            Everything + 1:1 access
                          </p>
                          <div
                            style={{ backgroundColor: activeColor.hex }}
                            className="mt-1.5 w-full py-1 rounded-[4px] text-[8.5px] font-semibold text-white text-center"
                          >
                            Subscribe
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Make it yours + Value Prop Info Card (aligned cleanly with browser bottom) */}
          <div className="flex flex-col gap-3.5 justify-between">
            {/* Card 1: Make it yours */}
            <div className="flex-1 rounded-[12px] border border-[#E5E3DC] bg-white p-4">
              <h2 className="text-[15px] leading-5 font-semibold text-[var(--text-primary)]">
                Make it yours
              </h2>
              <p className="mt-1 text-[11.5px] leading-4 text-[var(--text-secondary)]">
                Pick a look for your site. You can change this anytime.
              </p>

              {/* Color Swatches */}
              <div className="mt-3.5">
                <p className="text-[11.5px] font-medium text-[#686475] mb-2">Color</p>
                <div className="flex items-center gap-3.5">
                  {COLOR_OPTIONS.map((c) => {
                    const active = c.key === selectedColor
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => handleColorSelect(c.key)}
                        aria-label={`Select ${c.label} color`}
                        className="flex flex-col items-center gap-1 cursor-pointer group"
                      >
                        <span
                          className={`w-[30px] h-[30px] rounded-full flex items-center justify-center transition-all ${
                            active
                              ? 'ring-[2px] ring-offset-[2px] ring-[#17161C]'
                              : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                        <span
                          className={`text-[10.5px] ${
                            active ? 'font-medium text-[#4F4C5B]' : 'text-[#6F6C77]'
                          }`}
                        >
                          {c.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Font Selector — Warm beige #EFECE6 rows */}
              <div className="mt-4">
                <p className="text-[11.5px] font-medium text-[#686475] mb-2">Font</p>
                <div className="flex flex-col gap-1.5">
                  {FONT_OPTIONS.map((font) => {
                    const active = font === selectedFont
                    return (
                      <button
                        key={font}
                        type="button"
                        onClick={() => handleFontSelect(font)}
                        style={{ fontFamily: `"${font}", Geist, Inter, sans-serif` }}
                        className={`w-full h-[35px] px-3 rounded-[7px] text-left flex items-center gap-2.5 transition-colors cursor-pointer bg-[#EFECE6] ${
                          active
                            ? 'border-[1.5px] border-[#17161C]'
                            : 'border border-[#E4E1DA] hover:border-[#C8C5BE]'
                        }`}
                      >
                        <span className="text-[13px] font-medium text-[#2B2836]">Aa</span>
                        <span className="text-[12px] font-normal text-[#2B2836]">{font}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Card 2: Value Prop Bullets */}
            <div className="rounded-[12px] border border-[#E5E3DC] bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#353241] shrink-0" strokeWidth={1.7} />
                <p className="text-[11.5px] leading-4 text-[#5A5766]">
                  Post exclusive content for your subscribers
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-3.5 h-3.5 text-[#353241] shrink-0" strokeWidth={1.7} />
                <p className="text-[11.5px] leading-4 text-[#5A5766]">
                  Sell memberships &amp; one-off unlocks
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link2 className="w-3.5 h-3.5 text-[#353241] shrink-0" strokeWidth={1.7} />
                <p className="text-[11.5px] leading-4 text-[#5A5766]">
                  Replace every other bio link with this one
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTAs anchored below preview on bottom-left */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={completeWithTheme}
            style={{ backgroundColor: activeColor.hex }}
            className="px-6 h-[44px] rounded-[6px] text-[13px] font-medium text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            {isAuthenticated ? 'Save Website Changes' : 'Complete Building the Website'}
          </button>
          <button
            type="button"
            onClick={skipToDashboard}
            className="px-6 h-[44px] rounded-[6px] bg-[#FAF9F7] border border-[#DDDCE2] text-[13px] font-medium text-[#2B2836] hover:bg-[#F1EFEA] transition-colors cursor-pointer"
          >
            {isAuthenticated ? 'Back to Dashboard' : 'Skip to Dashboard'}
          </button>
        </div>
      </div>
    </div>
  )
}

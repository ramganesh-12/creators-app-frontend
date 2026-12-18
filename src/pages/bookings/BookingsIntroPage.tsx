import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Calendar, Handshake } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function BookingsIntroPage() {
  const navigate = useNavigate()

  return (
    <div className="max-w-[960px] mx-auto px-6 py-5 pb-14">
      {/* Page Header */}
      <header>
        <h1 className="text-[19px] leading-6 font-bold tracking-[-0.02em] text-[#17161C]">
          Bookings
        </h1>
        <p className="mt-0.5 text-[12px] leading-4 text-[#686475]">
          Get booked for 1:1 calls by fans and brands.
        </p>
      </header>

      {/* Dark Hero Card (#16151B) */}
      <section className="mt-3.5 relative rounded-[16px] bg-[#16151B] text-white px-10 py-10 overflow-hidden">
        {/* Concentric circular rings centered behind right card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 w-[390px] h-[390px] rounded-full border border-white/[0.10] flex items-center justify-center"
        >
          <div className="w-[274px] h-[274px] rounded-full border border-white/[0.11] flex items-center justify-center">
            <div className="w-[162px] h-[162px] rounded-full border border-white/[0.12]" />
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Copy & CTA */}
          <div className="lg:col-span-7">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">
              BOOKINGS · 1:1 CALLS
            </p>
            <h2 className="mt-3 text-[25px] sm:text-[28px] leading-[1.15] font-bold tracking-[-0.025em]">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>
            <p className="mt-3 text-[12px] leading-[1.55] text-white/65 max-w-[390px]">
              Fans book paid video or voice calls with you. Brands book calls to talk collabs. You
              set the hours and prices — and approve every request.
            </p>

            <div className="mt-6">
              <Button
                type="button"
                onClick={() => navigate('/bookings/availability')}
                className="px-4.5 h-[38px] rounded-[9px] bg-[#FFFFFF] text-[#17161C] text-[12px] font-semibold hover:bg-[#F3F2F6] shadow-none gap-1.5 cursor-pointer"
              >
                <span>Set up bookings</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
              <p className="mt-3.5 text-[10.5px] text-white/45">
                Takes about 3 minutes. Nothing goes live until you share your link.
              </p>
            </div>
          </div>

          {/* Right Tilted Mock Request Card + Straight White Brand Pill */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end lg:pr-10 gap-3.5">
            <div className="w-full max-w-[218px] rounded-[12px] bg-[#FFFFFF] text-[#17161C] p-3 shadow-[0_14px_32px_rgba(0,0,0,0.38)] rotate-[2.5deg]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#F1F0F4] text-[#17161C] text-[9px] font-semibold flex items-center justify-center shrink-0">
                    P
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold text-[#17161C] leading-tight">
                      Priya Sharma
                    </p>
                    <p className="mt-0.5 text-[8.5px] text-[#686475] whitespace-nowrap">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>
                <span className="text-[10.5px] font-semibold text-[#17161C] shrink-0">₹1,500</span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/bookings/calls')}
                  className="h-[30px] rounded-[7px] bg-[#FFFFFF] border-[#DFDEE5] text-[10.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
                >
                  Decline
                </Button>
                <Button
                  type="button"
                  onClick={() => navigate('/bookings/calls')}
                  className="h-[30px] rounded-[7px] bg-[var(--brand-accent)] text-white text-[10.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                >
                  Accept
                </Button>
              </div>
            </div>

            <div className="relative z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFFFF] text-[#17161C] text-[9.5px] font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.32)] mr-1">
              <Handshake className="w-2.5 h-2.5 text-[#3F3D4B]" strokeWidth={1.8} />
              <span>Nike wants a collab call</span>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Card — Single white card divided by vertical center line (exact C0) */}
      <section className="mt-3.5 rounded-[13px] border border-[#E5E5EA] bg-white overflow-hidden">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFF3]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#686475]">
            GET STARTED · 2 STEPS + 1 OPTIONAL
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="w-5 h-[3px] rounded-full bg-[#DFDDE4]" />
              <span className="w-5 h-[3px] rounded-full bg-[#DFDDE4]" />
            </div>
            <span className="text-[11px] font-medium text-[#686475]">0 of 2 done</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-[#EFEFF3]">
          {/* Step 1 */}
          <div className="p-4">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-[5px] bg-[#F2F2F5] text-[#2B2836] text-[10.5px] font-semibold">
              1
            </span>
            <h3 className="mt-2.5 text-[13.5px] font-semibold text-[#17161C]">
              Set your hours &amp; prices
            </h3>
            <p className="mt-1 text-[11.5px] leading-[17px] text-[#686475]">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <div className="mt-3.5">
              <Button
                type="button"
                onClick={() => navigate('/bookings/availability')}
                className="px-3.5 h-8 rounded-[8px] bg-[var(--brand-accent)] text-white text-[11.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Set hours &amp; prices</span>
              </Button>
            </div>
          </div>

          {/* Step 2 */}
          <div
            onClick={() => navigate('/bookings/calls')}
            className="p-4 hover:bg-[#FAFAFC] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-[5px] bg-[#F2F2F5] text-[#2B2836] text-[10.5px] font-semibold">
              2
            </span>
            <div className="mt-2.5 flex items-center gap-2">
              <h3 className="text-[13.5px] font-semibold text-[#17161C]">
                Let AI take brand calls
              </h3>
              <Badge
                variant="secondary"
                className="px-2 py-0.5 rounded-[5px] bg-[#F2F2F5] text-[10px] font-medium text-[#686475] border-0"
              >
                Optional
              </Badge>
            </div>
            <p className="mt-1 text-[11.5px] leading-[17px] text-[#686475]">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a
              summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

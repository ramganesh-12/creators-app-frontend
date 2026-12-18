import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
  X,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useBookings, type CallRequest, type UpcomingCall } from '../../context/BookingsContext'

const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
]

const METRICS = [
  { label: 'Total live streams', value: '1,000', delta: '+12' },
  { label: 'Total video calls', value: '1,000', delta: '+12' },
  { label: 'Total audio calls', value: '1,000', delta: '+12' },
  { label: 'Total bookings', value: '1,000', delta: '+12' },
]

export function CallsLandingPage() {
  const navigate = useNavigate()
  const {
    requests,
    upcomingCalls,
    pastCalls,
    declinedRequest,
    acceptRequest,
    declineRequest,
    undoDecline,
    clearDeclineToast,
    cancelAllUpcoming,
    kabirPhase,
  } = useBookings()

  const [selectedRequest, setSelectedRequest] = useState<CallRequest | null>(null)
  const [selectedUpcoming, setSelectedUpcoming] = useState<UpcomingCall | null>(null)
  const [showPastCalls, setShowPastCalls] = useState(false)
  const [showAiBrands, setShowAiBrands] = useState(false)
  const [showCancelAllConfirm, setShowCancelAllConfirm] = useState(false)
  const [activeLobbyCall, setActiveLobbyCall] = useState<UpcomingCall | null>(null)
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null)
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0])
  const [declineNote, setDeclineNote] = useState('')
  const [sendBookingLink, setSendBookingLink] = useState(true)
  const [showCancelAll, setShowCancelAll] = useState(false)

  const nextCall = upcomingCalls[0] ?? null
  const nextIsKabir = nextCall?.id === 'up-kabir'

  const openDeclineModal = (req: CallRequest) => {
    setSelectedRequest(null)
    setDeclineTarget(req)
    setDeclineReason(DECLINE_REASONS[0])
    setDeclineNote('')
    setSendBookingLink(true)
  }

  const confirmDecline = () => {
    if (!declineTarget) return
    declineRequest(declineTarget.id, declineReason, declineNote, sendBookingLink)
    setDeclineTarget(null)
  }

  return (
    <div className="max-w-[980px] mx-auto px-6 py-5 pb-16">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[19px] leading-6 font-bold tracking-[-0.02em] text-[#17161C]">
            Bookings
          </h1>
          <p className="mt-0.5 text-[12px] leading-4 text-[#686475]">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => navigate('/bookings/availability')}
          className="px-3 h-[32px] rounded-[8px] bg-white border-[#E2E1E7] text-[11.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-[#2B2836]" />
          <span>Manage availability &amp; Pricing</span>
        </Button>
      </header>

      {/* Top 4 KPI Metric Cards */}
      <section className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {METRICS.map((m) => (
          <div
            key={m.label}
            className="rounded-[12px] border border-[#E8E7EC] bg-white p-2 flex flex-col justify-between"
          >
            <div className="rounded-[9px] bg-[#F6F6F8] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="w-4.5 h-4.5 rounded-[5px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <Radio className="w-2.5 h-2.5" strokeWidth={2.2} />
                </span>
                <p className="text-[11.5px] font-medium text-[#686475] truncate">{m.label}</p>
              </div>
              <p className="mt-1 pl-6.5 text-[16px] leading-5 font-bold text-[#17161C]">
                {m.value}
              </p>
            </div>
            <div className="px-2 pt-2.5 pb-1 flex items-center gap-1.5 text-[11.5px]">
              <TrendingUp className="w-3 h-3 text-[#16A34A]" strokeWidth={2} />
              <span className="font-semibold text-[#16A34A]">{m.delta}</span>
              <span className="text-[#8A8696]">from last week</span>
            </div>
          </div>
        ))}
      </section>

      <Separator className="my-4 bg-[#EFEFF3]" />

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 cols: Past calls + Needs Your Response + Upcoming */}
        <div className="lg:col-span-8 space-y-6">
          {/* NEEDS YOUR RESPONSE */}
          <section>
            <div className="flex justify-end mb-2.5">
              <button
                type="button"
                onClick={() => setShowPastCalls(true)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2B2836] hover:opacity-75 cursor-pointer"
              >
                <span>Past calls</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#686475]">
                  NEEDS YOUR RESPONSE
                </h2>
                <span className="px-1.5 py-0.5 rounded-full bg-[#F1F0F4] text-[10.5px] font-bold text-[#2B2836]">
                  {requests.length}
                </span>
              </div>
              <p className="text-[11px] text-[#8A8696]">
                Unanswered requests expire after 48h, or 2h before the call
              </p>
            </div>

            {requests.length === 0 ? (
              <div className="rounded-[12px] border border-[#E5E5EA] bg-[#FAFAFC] p-5 text-center text-[12.5px] text-[#686475]">
                All caught up — no pending call requests.
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map((req) => {
                  const isSelected = selectedRequest?.id === req.id
                  return (
                    <div
                      key={req.id}
                      className={`rounded-[13px] bg-white p-4 transition-colors ${
                        isSelected
                          ? 'border-[1.5px] border-[var(--brand-accent)]'
                          : 'border border-[#E5E5EA]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Avatar className="w-8 h-8 shrink-0">
                            <AvatarImage
                              src={req.avatarUrl}
                              alt={req.fanName}
                              className="object-cover"
                            />
                            <AvatarFallback>{req.initial}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13.5px] font-semibold text-[#17161C]">
                                {req.fanName}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#686475]">
                                {req.callType === 'Video' ? (
                                  <Video className="w-3 h-3 text-[#7A7687]" />
                                ) : (
                                  <Phone className="w-3 h-3 text-[#7A7687]" />
                                )}
                                <span>
                                  {req.callType} · {req.durationMins} min
                                </span>
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11.5px] text-[#7A7687]">
                              {req.handle} · {req.badge}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[14px] font-semibold text-[#17161C]">
                            {req.price}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#FEF3E2] text-[#B45309] text-[10.5px] font-semibold">
                            <Clock className="w-2.5 h-2.5" />
                            <span>{req.respondIn}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2B2836]">
                          <Calendar className="w-3.5 h-3.5 text-[#686475]" />
                          <span>{req.dateTimeLabel}</span>
                        </p>
                        {req.conflictNote && (
                          <div className="mt-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F5F5F7] text-[11px] text-[#5B5868]">
                              <Clock className="w-3 h-3 shrink-0 text-[#7A7687]" />
                              <span>{req.conflictNote}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(req)}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2B2836] hover:opacity-75 cursor-pointer"
                        >
                          <span>View details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => openDeclineModal(req)}
                            className="px-3.5 h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-medium text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
                          >
                            Decline
                          </Button>
                          <Button
                            type="button"
                            onClick={() => acceptRequest(req.id)}
                            className="px-3.5 h-8 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12px] font-medium hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                          >
                            Accept
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* UPCOMING */}
          <section>
            <div className="flex items-center gap-2 mb-2.5">
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#686475]">
                UPCOMING
              </h2>
              <span className="px-1.5 py-0.5 rounded-full bg-[#F1F0F4] text-[10.5px] font-bold text-[#2B2836]">
                {upcomingCalls.length}
              </span>
            </div>

            {upcomingCalls.length === 0 ? (
              <div className="rounded-[12px] border border-[#E5E5EA] bg-[#FAFAFC] p-5 text-center text-[12.5px] text-[#686475]">
                No upcoming calls scheduled.
              </div>
            ) : (
              <div className="rounded-[13px] border border-[#E5E5EA] bg-white divide-y divide-[#EFEFF3]">
                {upcomingCalls.map((call) => {
                  const isKabir = call.id === 'up-kabir'
                  return (
                    <div
                      key={call.id}
                      className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-[42px] h-[44px] rounded-[9px] flex flex-col items-center justify-center shrink-0 ${
                            call.isToday
                              ? 'bg-[var(--brand-accent)] text-white'
                              : 'bg-[#F5F5F7] text-[#17161C]'
                          }`}
                        >
                          <span className="text-[8.5px] font-bold uppercase tracking-wider opacity-75">
                            {call.dateTagTop}
                          </span>
                          <span className="text-[15px] leading-4 font-bold">
                            {call.dateTagBottom}
                          </span>
                        </div>

                        <Avatar className="w-7.5 h-7.5 shrink-0">
                          <AvatarImage
                            src={call.avatarUrl}
                            alt={call.fanName}
                            className="object-cover"
                          />
                          <AvatarFallback>{call.initial}</AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#17161C] truncate">
                            {call.fanName}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11.5px] text-[#7A7687]">
                            {call.callType === 'Video' ? (
                              <Video className="w-3 h-3 text-[#8A8696]" />
                            ) : (
                              <Phone className="w-3 h-3 text-[#8A8696]" />
                            )}
                            <span>
                              {call.timeRange} · {call.callType} · {call.durationMins} min ·{' '}
                              {call.price}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isKabir && kabirPhase === 'scheduled' && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5B5868] mr-1">
                            <Clock className="w-3 h-3 text-[#7A7687]" />
                            <span>Starts in 2h 15m</span>
                          </span>
                        )}

                        {isKabir && kabirPhase === 'join_window' && (
                          <>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#15803D] text-[11.5px] font-semibold">
                              <Clock className="w-3 h-3" />
                              <span>Starts in 8 min</span>
                            </span>
                            <Button
                              type="button"
                              onClick={() => setActiveLobbyCall(call)}
                              className="px-3.5 h-8 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12px] font-medium hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                            >
                              <Video className="w-3 h-3" />
                              <span>Join</span>
                            </Button>
                          </>
                        )}

                        {isKabir && kabirPhase === 'live' && (
                          <>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#DC443A] text-[11.5px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC443A]" />
                              <span>Live</span>
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() => setActiveLobbyCall(call)}
                              className="px-3.5 h-8 rounded-[8px] bg-[#DC443A] text-white text-[12px] font-medium hover:bg-[#C6362D] shadow-none cursor-pointer"
                            >
                              <Video className="w-3 h-3" />
                              <span>Join now</span>
                            </Button>
                          </>
                        )}

                        {!isKabir && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedUpcoming(call)}
                            className="px-3 h-7.5 rounded-[8px] bg-white border-[#E2E1E7] text-[11.5px] font-medium text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
                          >
                            Details
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowCancelAll((v) => !v)}
                          aria-label="More options"
                          className="w-7.5 h-7.5 rounded-[8px] text-[#686475] hover:bg-[#F5F5F7] cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* C49: Cancel all upcoming calls red button */}
            {showCancelAll && upcomingCalls.length > 0 && (
              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setShowCancelAllConfirm(true)}
                  className="px-5 h-10 rounded-[10px] bg-[#E5484D] text-white text-[12.5px] font-semibold hover:bg-[#D13B40] shadow-xs cursor-pointer"
                >
                  Cancel all upcoming calls
                </Button>
              </div>
            )}
          </section>
        </div>

        {/* Right 4 cols: Next Call Dark Card + AI Summary Card */}
        <aside className="lg:col-span-4 space-y-3.5 lg:pt-7">
          {nextCall ? (
            <div className="rounded-[14px] bg-[#141319] text-white p-4">
              <div className="flex items-center justify-between gap-2">
                {nextIsKabir && kabirPhase === 'live' ? (
                  <>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/12 text-white/90 text-[10.5px] font-medium">
                      Live now
                    </span>
                    <span className="text-[11px] text-white/65">Started 2 min ago</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/12 text-white/90 text-[10.5px] font-medium">
                      Next call
                    </span>
                    <span className="text-[11px] font-medium text-white/80">
                      {nextIsKabir
                        ? kabirPhase === 'join_window'
                          ? 'in 8 min'
                          : 'in 2h 15m'
                        : `${nextCall.dateTagTop} ${nextCall.dateTagBottom}`}
                    </span>
                  </>
                )}
              </div>

              <div className="mt-3.5 flex items-center gap-2.5">
                <Avatar className="w-8 h-8 shrink-0">
                  <AvatarImage
                    src={nextCall.avatarUrl}
                    alt={nextCall.fanName}
                    className="object-cover"
                  />
                  <AvatarFallback>{nextCall.initial}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[13.5px] font-semibold">{nextCall.fanName}</p>
                  <p className="text-[11px] text-white/60">
                    {nextCall.isToday
                      ? 'Today'
                      : `${nextCall.dateTagTop} ${nextCall.dateTagBottom}`}{' '}
                    · {nextCall.timeRange.split('–')[0]?.trim()} · {nextCall.callType} ·{' '}
                    {nextCall.durationMins} min
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {(!nextIsKabir || kabirPhase === 'scheduled') && (
                  <>
                    <Button
                      type="button"
                      disabled
                      className="w-full h-9 rounded-[9px] bg-white/12 text-white/55 text-[12px] font-medium opacity-100 cursor-not-allowed hover:bg-white/12"
                    >
                      {nextIsKabir ? 'Opens at 3:50 PM' : 'Opens 10 min before'}
                    </Button>
                    <p className="mt-2.5 text-[11px] text-white/50 text-left">
                      You can join 10 minutes before the call.
                    </p>
                  </>
                )}

                {nextIsKabir && kabirPhase === 'join_window' && (
                  <>
                    <Button
                      type="button"
                      onClick={() => setActiveLobbyCall(nextCall)}
                      className="w-full h-9 rounded-[9px] bg-white text-[#17161C] text-[12px] font-semibold hover:bg-[#F3F2F6] shadow-none cursor-pointer"
                    >
                      Join call
                    </Button>
                    <p className="mt-2.5 text-[11px] text-white/60 text-left">
                      Check your camera and mic in the lobby before Kabir joins.
                    </p>
                  </>
                )}

                {nextIsKabir && kabirPhase === 'live' && (
                  <>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setActiveLobbyCall(nextCall)}
                      className="w-full h-9 rounded-[9px] bg-[#DC443A] text-white text-[12px] font-semibold hover:bg-[#C6362D] shadow-none cursor-pointer"
                    >
                      Join now
                    </Button>
                    <p className="mt-2.5 text-[11px] text-white/60 text-left">
                      Kabir is waiting for you.
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-[14px] bg-[#141319] text-white p-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/12 text-white/90 text-[10.5px] font-medium">
                Next call
              </span>
              <p className="mt-3 text-[13.5px] font-semibold">No upcoming calls</p>
              <p className="mt-1 text-[11px] text-white/60">
                When you accept a request, your next scheduled call will appear here.
              </p>
            </div>
          )}

          <div className="rounded-[12px] border border-[#E5E5EA] bg-white px-3.5 py-3 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-[#2B2836] shrink-0" strokeWidth={1.7} />
              <p className="text-[11.5px] leading-[16px] font-medium text-[#17161C]">
                Your AI agent spoke with 2 brands — Zomato and Lenskart
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAiBrands(true)}
              className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#2B2836] hover:opacity-75 shrink-0 cursor-pointer"
            >
              <span>View all</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </aside>
      </div>

      {/* C23: View details · Fan request (Official shadcn Sheet slide-over drawer) */}
      <Sheet
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-[460px] p-0 gap-0 flex flex-col justify-between rounded-l-[16px] overflow-hidden"
        >
          {selectedRequest && (
            <>
              <div className="overflow-y-auto flex-1">
                <SheetHeader className="px-6 pt-5 pb-4 border-b border-[#EFEFF3] text-left space-y-0">
                  <div className="flex items-start gap-3 pr-8">
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage
                        src={selectedRequest.avatarUrl}
                        alt={selectedRequest.fanName}
                        className="object-cover"
                      />
                      <AvatarFallback>{selectedRequest.initial}</AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle className="text-[16px] leading-5 font-semibold text-[#17161C]">
                        {selectedRequest.fanName}
                      </SheetTitle>
                      <SheetDescription className="mt-0.5 text-[12px] text-[#7A7687]">
                        {selectedRequest.handle} · {selectedRequest.fanSince}
                      </SheetDescription>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-[5px] bg-[#F2F2F5] text-[10.5px] font-semibold text-[#4F4C5B]">
                          {selectedRequest.badge}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-[#FEF3E2] text-[#B45309] text-[10.5px] font-semibold">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{selectedRequest.respondIn}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </SheetHeader>

                <div className="px-6 py-5 space-y-4 text-[12.5px]">
                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      {selectedRequest.callType === 'Video' ? (
                        <Video className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                      )}
                    </span>
                    <div>
                      <p className="text-[11px] text-[#8A8696]">Call</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedRequest.callType} call · {selectedRequest.durationMins} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[11px] text-[#8A8696]">When</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedRequest.dateTimeFull}
                      </p>
                      {selectedRequest.conflictNote && (
                        <p className="mt-0.5 text-[11.5px] text-[#7A7687]">
                          {selectedRequest.conflictNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      <Wallet className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[11px] text-[#8A8696]">Payment</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedRequest.price} paid
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-4 text-[#7A7687]">
                        Held safely until you accept. Refunded to{' '}
                        {selectedRequest.fanName.split(' ')[0]} automatically if you decline.
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <div className="rounded-[11px] bg-[#F6F6F8] p-3.5">
                      <p className="text-[11px] font-semibold text-[#686475]">
                        Message from {selectedRequest.fanName.split(' ')[0]}
                      </p>
                      <p className="mt-1 text-[12.5px] leading-[19px] text-[#2B2836]">
                        &ldquo;{selectedRequest.message}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#EFEFF3] flex items-center justify-end gap-2.5 bg-white">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openDeclineModal(selectedRequest)}
                  className="px-4 h-9 rounded-[8px] bg-white border-[#E5484D] text-[#DC2626] text-[12.5px] font-semibold hover:bg-[#FEF2F2] hover:text-[#DC2626] shadow-none cursor-pointer"
                >
                  Decline
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    acceptRequest(selectedRequest.id)
                    setSelectedRequest(null)
                  }}
                  className="px-5 h-9 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                >
                  Accept
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* C36: Decline · Fan (Official shadcn Dialog + Textarea + Checkbox) */}
      <Dialog
        open={Boolean(declineTarget)}
        onOpenChange={(open) => {
          if (!open) setDeclineTarget(null)
        }}
      >
        <DialogContent className="max-w-[480px] max-h-[calc(100vh-32px)] overflow-y-auto rounded-[16px] border-[#E5E5EA] p-5 gap-0">
          {declineTarget && (
            <>
              <DialogHeader className="text-left space-y-1 pr-6">
                <DialogTitle className="text-[17px] leading-6 font-semibold text-[#17161C]">
                  Decline {declineTarget.fanName.split(' ')[0]}&apos;s request?
                </DialogTitle>
                <DialogDescription className="text-[12px] text-[#7A7687]">
                  {declineTarget.dateTimeLabel.split('–')[0].trim()} · {declineTarget.callType} ·{' '}
                  {declineTarget.durationMins} min · {declineTarget.price}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <p className="text-[12px] font-semibold text-[#17161C] mb-2">Reason</p>
                <div className="flex flex-wrap gap-1.5">
                  {DECLINE_REASONS.map((reason) => {
                    const active = declineReason === reason
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setDeclineReason(reason)}
                        className={`px-3 h-7.5 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#17161C] text-white border-[#17161C]'
                            : 'bg-white text-[#2B2836] border-[#E2E1E7] hover:bg-[#F7F7F9]'
                        }`}
                      >
                        {reason}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-4">
                <Label
                  htmlFor="decline-message"
                  className="text-[12.5px] font-semibold text-[#17161C]"
                >
                  Message for {declineTarget.fanName.split(' ')[0]}{' '}
                  <span className="font-normal text-[#8A8696]">(optional)</span>
                </Label>
                <p className="mt-0.5 text-[11.5px] text-[#7A7687]">
                  {declineTarget.fanName.split(' ')[0]} will see this. A short note on why helps.
                </p>
                <div className="mt-1.5 relative">
                  <Textarea
                    id="decline-message"
                    rows={3}
                    maxLength={300}
                    value={declineNote}
                    onChange={(e) => setDeclineNote(e.target.value)}
                    placeholder={`e.g. "So sorry ${declineTarget.fanName.split(' ')[0]}, I'm travelling that day — would love to chat another time!"`}
                    className="w-full rounded-[9px] border-[1.5px] border-[#17161C] px-3 py-2.5 pb-6 text-[12.5px] text-[#17161C] placeholder:text-[#9A97A4] shadow-none focus-visible:ring-0 resize-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 bottom-2 text-[10.5px] text-[#9A97A4]">
                    {declineNote.length} / 300
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex items-start gap-2.5">
                <Checkbox
                  id="send-booking-link"
                  checked={sendBookingLink}
                  onCheckedChange={(checked) => setSendBookingLink(Boolean(checked))}
                  className="mt-0.5 cursor-pointer"
                />
                <Label htmlFor="send-booking-link" className="block cursor-pointer">
                  <p className="text-[12.5px] font-semibold text-[#17161C]">
                    Send my booking link so {declineTarget.fanName.split(' ')[0]} can pick another
                    time
                  </p>
                  <p className="text-[11px] font-normal text-[#7A7687] mt-0.5">
                    They&apos;ll see your open times for the next 30 days.
                  </p>
                </Label>
              </div>

              <div className="mt-3.5 rounded-[9px] bg-[#F5F5F7] px-3 py-2.5 flex items-center gap-2 text-[11.5px] text-[#4F4C5B]">
                <Wallet className="w-3.5 h-3.5 text-[#4F4C5B] shrink-0" strokeWidth={1.7} />
                <span>
                  {declineTarget.fanName.split(' ')[0]} gets their {declineTarget.price} back
                  automatically. The slot opens up for others.
                </span>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeclineTarget(null)}
                  className="px-4 h-9 rounded-[8px] bg-white border-[#E2E1E7] text-[12.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={confirmDecline}
                  className="px-4 h-9 rounded-[8px] bg-[#DC443A] text-white text-[12.5px] font-semibold hover:bg-[#C6362D] shadow-none cursor-pointer"
                >
                  Decline request
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* AI Agent Brand Calls Summary Sheet (same slide-over modal as View details) */}
      <Sheet open={showAiBrands} onOpenChange={setShowAiBrands}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-[460px] p-0 gap-0 flex flex-col justify-between rounded-l-[16px] overflow-hidden"
        >
          <div className="overflow-y-auto flex-1">
            <SheetHeader className="px-6 pt-5 pb-4 border-b border-[#EFEFF3] text-left space-y-0">
              <div className="pr-8">
                <SheetTitle className="text-[16px] leading-5 font-semibold text-[#17161C]">
                  AI agent brand calls
                </SheetTitle>
                <SheetDescription className="mt-1 text-[12px] text-[#7A7687]">
                  Summaries from calls your AI agent handled with brands.
                </SheetDescription>
              </div>
            </SheetHeader>

            <div className="px-6 py-5 space-y-3">
              {[
                {
                  brand: 'Zomato',
                  initials: 'Z',
                  budget: '₹45,000',
                  timeline: 'Mid-Oct campaign',
                  summary:
                    'Interested in 2 Instagram reels + 3 stories for their festive dining launch. Open to a 15-min kickoff call next week.',
                },
                {
                  brand: 'Lenskart',
                  initials: 'L',
                  budget: '₹35,000',
                  timeline: 'Late Oct',
                  summary:
                    'Looking for a morning-routine integration featuring their new lightweight frames. Shared brief and deliverables.',
                },
              ].map((item) => (
                <div
                  key={item.brand}
                  className="rounded-[12px] border border-[#E5E5EA] bg-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#F1F0F4] text-[#17161C] text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {item.initials}
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#17161C]">{item.brand}</p>
                        <p className="text-[11px] text-[#686475]">{item.timeline}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#15803D] text-[11px] font-semibold">
                      {item.budget}
                    </span>
                  </div>
                  <p className="text-[12px] leading-[18px] text-[#4F4C5B]">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-[#EFEFF3] flex items-center justify-end gap-2.5 bg-white">
            <Button
              type="button"
              onClick={() => setShowAiBrands(false)}
              className="px-5 h-9 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
            >
              Done
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Past Calls / Booking History Sheet (same slide-over modal as View details) */}
      <Sheet open={showPastCalls} onOpenChange={setShowPastCalls}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-[460px] p-0 gap-0 flex flex-col justify-between rounded-l-[16px] overflow-hidden"
        >
          <div className="overflow-y-auto flex-1">
            <SheetHeader className="px-6 pt-5 pb-4 border-b border-[#EFEFF3] text-left space-y-0">
              <div className="pr-8">
                <SheetTitle className="text-[16px] leading-5 font-semibold text-[#17161C]">
                  Past calls
                </SheetTitle>
                <SheetDescription className="mt-1 text-[12px] text-[#7A7687]">
                  Completed and refunded 1:1 call bookings.
                </SheetDescription>
              </div>
            </SheetHeader>

            <div className="px-6 py-5 space-y-3">
              {pastCalls.map((call) => (
                <div
                  key={call.id}
                  className="rounded-[12px] border border-[#E5E5EA] bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage
                        src={call.avatarUrl}
                        alt={call.fanName}
                        className="object-cover"
                      />
                      <AvatarFallback>{call.initial}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#17161C] truncate">
                        {call.fanName}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#686475] truncate">
                        {call.dateLabel}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7A7687]">
                        {call.callType} call · {call.durationMins} min
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-semibold text-[#17161C]">{call.price}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#15803D] text-[10.5px] font-semibold">
                      {call.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-[#EFEFF3] flex items-center justify-end gap-2.5 bg-white">
            <Button
              type="button"
              onClick={() => setShowPastCalls(false)}
              className="px-5 h-9 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
            >
              Done
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Upcoming Call Details Sheet (same slide-over modal as View details) */}
      <Sheet
        open={Boolean(selectedUpcoming)}
        onOpenChange={(open) => {
          if (!open) setSelectedUpcoming(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-[460px] p-0 gap-0 flex flex-col justify-between rounded-l-[16px] overflow-hidden"
        >
          {selectedUpcoming && (
            <>
              <div className="overflow-y-auto flex-1">
                <SheetHeader className="px-6 pt-5 pb-4 border-b border-[#EFEFF3] text-left space-y-0">
                  <div className="flex items-start gap-3 pr-8">
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage
                        src={selectedUpcoming.avatarUrl}
                        alt={selectedUpcoming.fanName}
                        className="object-cover"
                      />
                      <AvatarFallback>{selectedUpcoming.initial}</AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle className="text-[16px] leading-5 font-semibold text-[#17161C]">
                        {selectedUpcoming.fanName}
                      </SheetTitle>
                      <SheetDescription className="mt-0.5 text-[12px] text-[#7A7687]">
                        Confirmed upcoming booking
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>

                <div className="px-6 py-5 space-y-4 text-[12.5px]">
                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      {selectedUpcoming.callType === 'Video' ? (
                        <Video className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                      )}
                    </span>
                    <div>
                      <p className="text-[11px] text-[#686475]">Call</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedUpcoming.callType} call · {selectedUpcoming.durationMins} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[11px] text-[#686475]">When</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedUpcoming.dateTagTop} {selectedUpcoming.dateTagBottom} ·{' '}
                        {selectedUpcoming.timeRange}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-7.5 h-7.5 rounded-[8px] bg-[#F5F5F7] flex items-center justify-center shrink-0 mt-0.5">
                      <Wallet className="w-3.5 h-3.5 text-[#4F4C5B]" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="text-[11px] text-[#686475]">Payment</p>
                      <p className="mt-0.5 font-semibold text-[#17161C]">
                        {selectedUpcoming.price} paid
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#EFEFF3] flex items-center justify-end gap-2.5 bg-white">
                <Button
                  type="button"
                  onClick={() => setSelectedUpcoming(null)}
                  className="px-5 h-9 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                >
                  Done
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Cancel All Upcoming Calls Confirmation Dialog */}
      <Dialog open={showCancelAllConfirm} onOpenChange={setShowCancelAllConfirm}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[400px] rounded-[16px] border-[#E5E5EA] p-5 sm:p-6 gap-0"
        >
          <DialogHeader className="text-left space-y-1.5">
            <DialogTitle className="text-[17px] leading-6 font-semibold text-[#17161C]">
              Cancel all upcoming calls?
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-5 text-[#686475]">
              All {upcomingCalls.length} upcoming booked calls will be cancelled and fans will be
              refunded automatically.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCancelAllConfirm(false)}
              className="h-9 rounded-[9px] bg-white border-[#E2E1E7] text-[12.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Keep calls
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                cancelAllUpcoming()
                setShowCancelAll(false)
                setShowCancelAllConfirm(false)
              }}
              className="h-9 rounded-[9px] bg-[#DC443A] text-white text-[12.5px] font-semibold hover:bg-[#C6362D] shadow-none cursor-pointer"
            >
              Cancel all
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Call Lobby / Live Session Preview Dialog */}
      <Dialog
        open={Boolean(activeLobbyCall)}
        onOpenChange={(open) => {
          if (!open) setActiveLobbyCall(null)
        }}
      >
        <DialogContent className="max-w-[420px] rounded-[16px] border-[#E5E5EA] p-5 sm:p-6 gap-0">
          {activeLobbyCall && (
            <>
              <DialogHeader className="text-left space-y-1">
                <DialogTitle className="text-[17px] leading-6 font-semibold text-[#17161C]">
                  {kabirPhase === 'live'
                    ? `Live call with ${activeLobbyCall.fanName}`
                    : `Call lobby · ${activeLobbyCall.fanName}`}
                </DialogTitle>
                <DialogDescription className="text-[12.5px] text-[#686475]">
                  {activeLobbyCall.callType} · {activeLobbyCall.durationMins} min ·{' '}
                  {activeLobbyCall.timeRange}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 rounded-[12px] bg-[#141319] text-white p-5 text-center space-y-2">
                <Avatar className="w-12 h-12 mx-auto">
                  <AvatarImage
                    src={activeLobbyCall.avatarUrl}
                    alt={activeLobbyCall.fanName}
                    className="object-cover"
                  />
                  <AvatarFallback>{activeLobbyCall.initial}</AvatarFallback>
                </Avatar>
                <p className="text-[13px] font-semibold">
                  {kabirPhase === 'live'
                    ? `${activeLobbyCall.fanName} is connected and waiting`
                    : 'Camera & microphone ready'}
                </p>
                <p className="text-[11px] text-white/60">
                  {kabirPhase === 'live'
                    ? 'You are now in the live session.'
                    : 'Waiting for the call start time.'}
                </p>
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  onClick={() => setActiveLobbyCall(null)}
                  className="h-9 px-4 rounded-[8px] bg-[var(--brand-accent)] text-white text-[12px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
                >
                  Leave room
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* C32: Floating Bottom-Center Emerald Green Refund Toast with Undo */}
      {declinedRequest && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] bg-[#248A5A] text-white text-[12.5px] font-medium whitespace-nowrap shadow-[0_10px_28px_rgba(23,22,28,0.22),0_4px_10px_rgba(23,22,28,0.12)]"
        >
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          <span>
            Request declined · {declinedRequest.fanName.split(' ')[0]} is refunded{' '}
            {declinedRequest.price}
          </span>
          <button
            type="button"
            onClick={undoDecline}
            className="ml-1 font-bold underline underline-offset-2 hover:opacity-85 cursor-pointer"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={clearDeclineToast}
            aria-label="Dismiss toast"
            className="ml-1 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

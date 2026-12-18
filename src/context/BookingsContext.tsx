import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CallRequest {
  id: string
  initial: string
  avatarUrl: string
  fanName: string
  handle: string
  fanSince: string
  badge: string
  callType: 'Video' | 'Voice'
  durationMins: number
  dateTimeLabel: string
  dateTimeFull: string
  conflictNote?: string
  price: string
  respondIn: string
  message: string
}

export interface UpcomingCall {
  id: string
  initial: string
  avatarUrl: string
  fanName: string
  dateTagTop: string
  dateTagBottom: string
  isToday?: boolean
  timeRange: string
  callType: 'Video' | 'Voice'
  durationMins: number
  price: string
  startsInLabel?: string
}

export interface TimeRange {
  id: string
  start: string
  end: string
}

export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export interface DayAvailability {
  day: DayKey
  enabled: boolean
  ranges: TimeRange[]
}

export interface TimeSlot {
  id: string
  start: string
  end: string
}

export interface WeekDaySchedule {
  day: string
  short: string
  enabled: boolean
  slots: TimeSlot[]
}

export interface UnavailableRangeItem {
  id: string
  dateLabel: string
  note: string
  dateKeys: string[]
}

export interface PastCall {
  id: string
  initial: string
  avatarUrl: string
  fanName: string
  dateLabel: string
  callType: 'Video' | 'Voice'
  durationMins: number
  price: string
  status: 'Completed' | 'Refunded'
}

export interface BookingRulesState {
  breakBetween: string
  noticeBefore: string
  bookUpTo: string
}

export interface PricingState {
  video30Price: string
  voice15Price: string
}

export type KabirCallPhase = 'scheduled' | 'join_window' | 'live'
export type CallNotificationMode =
  'none' | 'upcoming_30m' | 'upcoming_10m' | 'call_started' | 'creator_late'

interface BookingsContextValue {
  requests: CallRequest[]
  upcomingCalls: UpcomingCall[]
  pastCalls: PastCall[]
  declinedRequest: CallRequest | null
  acceptRequest: (id: string) => void
  declineRequest: (id: string, reason: string, note: string, sendLink: boolean) => void
  undoDecline: () => void
  clearDeclineToast: () => void
  cancelAllUpcoming: () => void
  restoreDemoCalls: () => void
  kabirPhase: KabirCallPhase
  setKabirPhase: (phase: KabirCallPhase) => void
  notificationMode: CallNotificationMode
  setNotificationMode: (mode: CallNotificationMode) => void
  availability: DayAvailability[]
  setAvailability: React.Dispatch<React.SetStateAction<DayAvailability[]>>
  unavailableDates: string[]
  addUnavailableDate: (date: string) => void
  removeUnavailableDate: (date: string) => void
  savedWeek: WeekDaySchedule[]
  setSavedWeek: React.Dispatch<React.SetStateAction<WeekDaySchedule[]>>
  savedTimezone: string
  setSavedTimezone: (tz: string) => void
  savedUnavailableRanges: UnavailableRangeItem[]
  setSavedUnavailableRanges: React.Dispatch<React.SetStateAction<UnavailableRangeItem[]>>
  savedBookingRules: BookingRulesState
  setSavedBookingRules: (rules: BookingRulesState) => void
  savedPricing: PricingState
  setSavedPricing: (pricing: PricingState) => void
  hasUnsavedChanges: boolean
  setHasUnsavedChanges: (dirty: boolean) => void
  pendingLeaveTarget: string | null
  setPendingLeaveTarget: (path: string | null) => void
}

const INITIAL_REQUESTS: CallRequest[] = [
  {
    id: 'req-priya',
    initial: 'P',
    avatarUrl: '/avatars/priya.png',
    fanName: 'Priya Sharma',
    handle: '@priya.wellness',
    fanSince: 'Fan since Aug 2026',
    badge: 'First-time booking',
    callType: 'Video',
    durationMins: 30,
    dateTimeLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    dateTimeFull: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    conflictNote: '1 other request for this time — the first one you accept gets the slot',
    price: '₹1,500',
    respondIn: 'Respond in 22h',
    message:
      "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
  },
  {
    id: 'req-rohan',
    initial: 'R',
    avatarUrl: '/avatars/rohan.png',
    fanName: 'Rohan Mehta',
    handle: '@rohan.lifts',
    fanSince: 'Fan since Mar 2026',
    badge: 'Booked 2 calls before',
    callType: 'Voice',
    durationMins: 15,
    dateTimeLabel: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    dateTimeFull: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
    price: '₹800',
    respondIn: 'Respond in 40h',
    message: 'Quick fitness Q&A, following up on your last reel.',
  },
]

const INITIAL_UPCOMING: UpcomingCall[] = [
  {
    id: 'up-kabir',
    initial: 'K',
    avatarUrl: '/avatars/kabir.png',
    fanName: 'Kabir Singh',
    dateTagTop: 'TODAY',
    dateTagBottom: '5',
    isToday: true,
    timeRange: '4:00 – 4:30 PM',
    callType: 'Video',
    durationMins: 30,
    price: '₹1,500',
    startsInLabel: 'Starts in 2h 15m',
  },
  {
    id: 'up-ananya',
    initial: 'A',
    avatarUrl: '/avatars/ananya.png',
    fanName: 'Ananya Rao',
    dateTagTop: 'WED',
    dateTagBottom: '7',
    timeRange: '6:00 – 6:15 PM',
    callType: 'Voice',
    durationMins: 15,
    price: '₹800',
  },
  {
    id: 'up-meera',
    initial: 'M',
    avatarUrl: '/avatars/meera.png',
    fanName: 'Meera Iyer',
    dateTagTop: 'SAT',
    dateTagBottom: '10',
    timeRange: '12:00 – 12:30 PM',
    callType: 'Video',
    durationMins: 30,
    price: '₹1,500',
  },
]

const INITIAL_PAST_CALLS: PastCall[] = [
  {
    id: 'past-dev',
    initial: 'D',
    avatarUrl: '/avatars/ananya.png',
    fanName: 'Devika Nair',
    dateLabel: 'Mon, Oct 2 · 5:00 – 5:30 PM',
    callType: 'Video',
    durationMins: 30,
    price: '₹1,500',
    status: 'Completed',
  },
  {
    id: 'past-arjun',
    initial: 'A',
    avatarUrl: '/avatars/kabir.png',
    fanName: 'Arjun Verma',
    dateLabel: 'Sat, Sep 30 · 11:30 – 11:45 AM',
    callType: 'Voice',
    durationMins: 15,
    price: '₹800',
    status: 'Completed',
  },
]

const INITIAL_WEEK_SCHEDULE: WeekDaySchedule[] = [
  {
    day: 'Monday',
    short: 'Mon',
    enabled: true,
    slots: [
      { id: 'mon-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'mon-2', start: '3:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Tuesday',
    short: 'Tue',
    enabled: true,
    slots: [
      { id: 'tue-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'tue-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Wednesday',
    short: 'Wed',
    enabled: true,
    slots: [{ id: 'wed-1', start: '10:00 AM', end: '6:00 PM' }],
  },
  {
    day: 'Thursday',
    short: 'Thu',
    enabled: true,
    slots: [
      { id: 'thu-1', start: '11:00 AM', end: '1:00 PM' },
      { id: 'thu-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Friday',
    short: 'Fri',
    enabled: true,
    slots: [{ id: 'fri-1', start: '10:00 AM', end: '4:00 PM' }],
  },
  {
    day: 'Saturday',
    short: 'Sat',
    enabled: true,
    slots: [{ id: 'sat-1', start: '11:00 AM', end: '2:00 PM' }],
  },
  {
    day: 'Sunday',
    short: 'Sun',
    enabled: false,
    slots: [],
  },
]

function toDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function buildInitialUnavailableRanges(): UnavailableRangeItem[] {
  const now = new Date()
  const d1 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2)
  const d3 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3)
  const m1 = d1.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const m3 = d3.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const dateLabel =
    m1 === m3
      ? `${m1} ${d1.getDate()}–${d3.getDate()}`
      : `${m1} ${d1.getDate()}–${m3} ${d3.getDate()}`

  return [
    {
      id: 'initial-travelling',
      dateLabel,
      note: 'Travelling',
      dateKeys: [toDateKey(d1), toDateKey(d2), toDateKey(d3)],
    },
  ]
}

function parseDateTag(dateTimeLabel: string): { top: string; bottom: string } {
  // Expected format: "Thu, Oct 8 · 4:00 – 4:30 PM" or "Fri, Oct 9 · 11:00 – 11:15 AM"
  const match = dateTimeLabel.match(/^([A-Za-z]{3}),\s+[A-Za-z]+\s+(\d{1,2})/)
  if (match) {
    return { top: match[1].toUpperCase(), bottom: match[2] }
  }
  return { top: 'THU', bottom: '8' }
}

const INITIAL_AVAILABILITY: DayAvailability[] = [
  { day: 'Mon', enabled: true, ranges: [{ id: 'mon-1', start: '09:00', end: '17:00' }] },
  { day: 'Tue', enabled: true, ranges: [{ id: 'tue-1', start: '09:00', end: '17:00' }] },
  { day: 'Wed', enabled: true, ranges: [{ id: 'wed-1', start: '09:00', end: '17:00' }] },
  { day: 'Thu', enabled: true, ranges: [{ id: 'thu-1', start: '09:00', end: '17:00' }] },
  { day: 'Fri', enabled: true, ranges: [{ id: 'fri-1', start: '09:00', end: '15:00' }] },
  { day: 'Sat', enabled: false, ranges: [] },
  { day: 'Sun', enabled: false, ranges: [] },
]

const BookingsContext = createContext<BookingsContextValue | null>(null)

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<CallRequest[]>(INITIAL_REQUESTS)
  const [upcomingCalls, setUpcomingCalls] = useState<UpcomingCall[]>(INITIAL_UPCOMING)
  const [pastCalls] = useState<PastCall[]>(INITIAL_PAST_CALLS)
  const [declinedRequest, setDeclinedRequest] = useState<CallRequest | null>(null)

  useEffect(() => {
    if (!declinedRequest) return
    const timer = window.setTimeout(() => setDeclinedRequest(null), 5000)
    return () => window.clearTimeout(timer)
  }, [declinedRequest])
  const [kabirPhase, setKabirPhase] = useState<KabirCallPhase>('scheduled')
  const [notificationMode, setNotificationMode] = useState<CallNotificationMode>('none')

  const [availability, setAvailability] = useState<DayAvailability[]>(INITIAL_AVAILABILITY)
  const [unavailableDates, setUnavailableDates] = useState<string[]>([])
  const [savedWeek, setSavedWeek] = useState<WeekDaySchedule[]>(INITIAL_WEEK_SCHEDULE)
  const [savedTimezone, setSavedTimezone] = useState('Asia/Kolkata (IST)')
  const [savedUnavailableRanges, setSavedUnavailableRanges] = useState<UnavailableRangeItem[]>(() =>
    buildInitialUnavailableRanges(),
  )
  const [savedBookingRules, setSavedBookingRules] = useState<BookingRulesState>({
    breakBetween: '15 min',
    noticeBefore: '24 hours',
    bookUpTo: '30 days ahead',
  })
  const [savedPricing, setSavedPricing] = useState<PricingState>({
    video30Price: '1500',
    voice15Price: '800',
  })
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [pendingLeaveTarget, setPendingLeaveTarget] = useState<string | null>(null)

  const acceptRequest = (id: string) => {
    const req = requests.find((r) => r.id === id)
    if (!req) return
    const { top, bottom } = parseDateTag(req.dateTimeLabel)
    setRequests((prev) => prev.filter((r) => r.id !== id))
    setUpcomingCalls((prev) => [
      ...prev,
      {
        id: `accepted-${req.id}`,
        initial: req.initial,
        avatarUrl: req.avatarUrl,
        fanName: req.fanName,
        dateTagTop: top,
        dateTagBottom: bottom,
        timeRange: req.dateTimeLabel.split('·')[1]?.trim() || '4:00 – 4:30 PM',
        callType: req.callType,
        durationMins: req.durationMins,
        price: req.price,
      },
    ])
  }

  const declineRequest = (id: string, _reason: string, _note: string, _sendLink: boolean) => {
    const req = requests.find((r) => r.id === id)
    if (!req) return
    setRequests((prev) => prev.filter((r) => r.id !== id))
    setDeclinedRequest(req)
  }

  const undoDecline = () => {
    if (!declinedRequest) return
    setRequests((prev) => [declinedRequest, ...prev])
    setDeclinedRequest(null)
  }

  const clearDeclineToast = () => {
    setDeclinedRequest(null)
  }

  const cancelAllUpcoming = () => {
    setUpcomingCalls([])
  }

  const restoreDemoCalls = () => {
    setRequests(INITIAL_REQUESTS)
    setUpcomingCalls(INITIAL_UPCOMING)
    setDeclinedRequest(null)
    setKabirPhase('scheduled')
  }

  const addUnavailableDate = (date: string) => {
    setUnavailableDates((prev) => (prev.includes(date) ? prev : [...prev, date]))
    setHasUnsavedChanges(true)
  }

  const removeUnavailableDate = (date: string) => {
    setUnavailableDates((prev) => prev.filter((d) => d !== date))
    setHasUnsavedChanges(true)
  }

  return (
    <BookingsContext.Provider
      value={{
        requests,
        upcomingCalls,
        pastCalls,
        declinedRequest,
        acceptRequest,
        declineRequest,
        undoDecline,
        clearDeclineToast,
        cancelAllUpcoming,
        restoreDemoCalls,
        kabirPhase,
        setKabirPhase,
        notificationMode,
        setNotificationMode,
        availability,
        setAvailability,
        unavailableDates,
        addUnavailableDate,
        removeUnavailableDate,
        savedWeek,
        setSavedWeek,
        savedTimezone,
        setSavedTimezone,
        savedUnavailableRanges,
        setSavedUnavailableRanges,
        savedBookingRules,
        setSavedBookingRules,
        savedPricing,
        setSavedPricing,
        hasUnsavedChanges,
        setHasUnsavedChanges,
        pendingLeaveTarget,
        setPendingLeaveTarget,
      }}
    >
      {children}
    </BookingsContext.Provider>
  )
}

export function useBookings() {
  const ctx = useContext(BookingsContext)
  if (!ctx) {
    throw new Error('useBookings must be used within BookingsProvider')
  }
  return ctx
}

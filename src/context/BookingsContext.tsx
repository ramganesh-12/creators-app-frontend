import { createContext, useContext, useState, type ReactNode } from 'react'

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

export type KabirCallPhase = 'scheduled' | 'join_window' | 'live'
export type CallNotificationMode = 'none' | 'upcoming_10m' | 'call_started'

interface BookingsContextValue {
  requests: CallRequest[]
  upcomingCalls: UpcomingCall[]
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
  const [declinedRequest, setDeclinedRequest] = useState<CallRequest | null>(null)
  const [kabirPhase, setKabirPhase] = useState<KabirCallPhase>('scheduled')
  const [notificationMode, setNotificationMode] = useState<CallNotificationMode>('none')

  const [availability, setAvailability] = useState<DayAvailability[]>(INITIAL_AVAILABILITY)
  const [unavailableDates, setUnavailableDates] = useState<string[]>([])
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [pendingLeaveTarget, setPendingLeaveTarget] = useState<string | null>(null)

  const acceptRequest = (id: string) => {
    const req = requests.find((r) => r.id === id)
    if (!req) return
    setRequests((prev) => prev.filter((r) => r.id !== id))
    setUpcomingCalls((prev) => [
      ...prev,
      {
        id: `accepted-${req.id}`,
        initial: req.initial,
        avatarUrl: req.avatarUrl,
        fanName: req.fanName,
        dateTagTop: 'THU',
        dateTagBottom: '8',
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

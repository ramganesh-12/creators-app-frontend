import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  DollarSign,
  Globe,
  Plus,
  Shield,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuthFlow } from '../../context/AuthFlowContext'
import {
  useBookings,
  type TimeSlot,
  type UnavailableRangeItem,
  type WeekDaySchedule,
} from '../../context/BookingsContext'

const loadUnavailableDaysModal = () =>
  import('../../components/bookings/UnavailableDaysModal').then((m) => ({
    default: m.UnavailableDaysModal,
  }))

const UnavailableDaysModal = lazy(loadUnavailableDaysModal)

function timeToMinutes(label: string): number {
  const match = label.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return 0
  let hours = Number(match[1])
  const mins = Number(match[2])
  const period = match[3].toUpperCase()
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  return hours * 60 + mins
}

const TIME_OPTIONS = [
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
]

function slotsOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA < endB && endA > startB
}

function getValidEndOptions(slots: TimeSlot[], startTime: string): string[] {
  const startMins = timeToMinutes(startTime)
  const laterStarts = slots.map((s) => timeToMinutes(s.start)).filter((m) => m > startMins)
  const nextSlotStart = laterStarts.length > 0 ? Math.min(...laterStarts) : Infinity

  return TIME_OPTIONS.filter((t) => {
    const endMins = timeToMinutes(t)
    return endMins > startMins && endMins <= nextSlotStart
  })
}

function isStartTimeInUse(slots: TimeSlot[], startTime: string): boolean {
  const startMins = timeToMinutes(startTime)
  const insideExisting = slots.some(
    (s) => startMins >= timeToMinutes(s.start) && startMins < timeToMinutes(s.end),
  )
  if (insideExisting) return true
  return getValidEndOptions(slots, startTime).length === 0
}

function pickDefaultEnd(validEnds: string[], startTime: string): string {
  const targetMins = timeToMinutes(startTime) + 120
  const preferred = validEnds.find((t) => timeToMinutes(t) === targetMins)
  return preferred ?? validEnds[validEnds.length - 1] ?? ''
}

function findFirstAvailableRange(slots: TimeSlot[]): { start: string; end: string } | null {
  // Prefer 7:00 PM – 9:00 PM if completely free (matches Figma C25 default)
  if (!isStartTimeInUse(slots, '7:00 PM')) {
    const ends = getValidEndOptions(slots, '7:00 PM')
    if (ends.length > 0) {
      return { start: '7:00 PM', end: pickDefaultEnd(ends, '7:00 PM') }
    }
  }

  for (const candidate of TIME_OPTIONS.slice(0, -1)) {
    if (!isStartTimeInUse(slots, candidate)) {
      const ends = getValidEndOptions(slots, candidate)
      if (ends.length > 0) {
        return { start: candidate, end: pickDefaultEnd(ends, candidate) }
      }
    }
  }
  return null
}

function isRangeValid(slots: TimeSlot[], startTime: string, endTime: string): boolean {
  const startMins = timeToMinutes(startTime)
  const endMins = timeToMinutes(endTime)
  if (endMins <= startMins) return false
  return !slots.some((s) =>
    slotsOverlap(startMins, endMins, timeToMinutes(s.start), timeToMinutes(s.end)),
  )
}

function formatSlotChip(slot: TimeSlot) {
  const startIsPm = slot.start.includes('PM')
  const endIsPm = slot.end.includes('PM')
  if (startIsPm && endIsPm) {
    return `${slot.start.replace(' PM', '')} – ${slot.end}`
  }
  return `${slot.start} – ${slot.end}`
}

function slotsSignature(day: WeekDaySchedule) {
  if (!day.enabled) return 'OFF'
  return day.slots.map((s) => `${s.start}-${s.end}`).join('|')
}

export function AvailabilityPricingPage() {
  const navigate = useNavigate()
  const { profile, logout } = useAuthFlow()
  const bookingSlug = profile.username || 'aisha'
  const {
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
    hasUnsavedChanges: isDirty,
    setHasUnsavedChanges: setIsDirty,
    pendingLeaveTarget,
    setPendingLeaveTarget,
  } = useBookings()

  const [activeTab, setActiveTab] = useState<'availability' | 'pricing'>('availability')
  const [timezone, setTimezone] = useState(savedTimezone)
  const [week, setWeek] = useState<WeekDaySchedule[]>(savedWeek)

  // Unavailable days (C5 / C27)
  const [unavailableList, setUnavailableList] =
    useState<UnavailableRangeItem[]>(savedUnavailableRanges)
  const [showUnavailableModal, setShowUnavailableModal] = useState(false)

  useEffect(() => {
    void loadUnavailableDaysModal()
  }, [])

  // Booking rules
  const [breakBetween, setBreakBetween] = useState(savedBookingRules.breakBetween)
  const [noticeBefore, setNoticeBefore] = useState(savedBookingRules.noticeBefore)
  const [bookUpTo, setBookUpTo] = useState(savedBookingRules.bookUpTo)

  // Inline + Add hours (C25)
  const [addingDay, setAddingDay] = useState<string | null>(null)
  const [newStart, setNewStart] = useState('7:00 PM')
  const [newEnd, setNewEnd] = useState('9:00 PM')
  const [startMenuOpen, setStartMenuOpen] = useState(false)

  // Copy hours popover (C26 / C26b)
  const [copySourceDay, setCopySourceDay] = useState<string | null>(null)
  const [copyTargets, setCopyTargets] = useState<string[]>([])

  // Save & dirty states (C40 / C40b / C41 / C42)
  const [isSaving, setIsSaving] = useState(false)
  const [showSavedToast, setShowSavedToast] = useState(false)

  useEffect(() => {
    if (!showSavedToast) return
    const timer = window.setTimeout(() => setShowSavedToast(false), 4500)
    return () => window.clearTimeout(timer)
  }, [showSavedToast])
  const [switchTabModalOpen, setSwitchTabModalOpen] = useState(false)
  const [copiedBookingLink, setCopiedBookingLink] = useState(false)

  const unsavedModal: 'none' | 'leave' | 'switch_tab' = pendingLeaveTarget
    ? 'leave'
    : switchTabModalOpen
      ? 'switch_tab'
      : 'none'

  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    return () => {
      setPendingLeaveTarget(null)
      setIsDirty(false)
    }
  }, [setIsDirty, setPendingLeaveTarget])

  // Pricing tab state
  const [video30Price, setVideo30Price] = useState(savedPricing.video30Price)
  const [voice15Price, setVoice15Price] = useState(savedPricing.voice15Price)

  const revertToSaved = () => {
    setWeek(savedWeek)
    setTimezone(savedTimezone)
    setUnavailableList(savedUnavailableRanges)
    setBreakBetween(savedBookingRules.breakBetween)
    setNoticeBefore(savedBookingRules.noticeBefore)
    setBookUpTo(savedBookingRules.bookUpTo)
    setVideo30Price(savedPricing.video30Price)
    setVoice15Price(savedPricing.voice15Price)
    setIsDirty(false)
  }

  const markDirty = () => {
    setIsDirty(true)
    setShowSavedToast(false)
  }

  const toggleDayEnabled = (dayName: string) => {
    setWeek((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d
        const nextEnabled = !d.enabled
        return {
          ...d,
          enabled: nextEnabled,
          slots:
            nextEnabled && d.slots.length === 0
              ? [
                  {
                    id: `${d.short.toLowerCase()}-${Date.now()}`,
                    start: '10:00 AM',
                    end: '1:00 PM',
                  },
                ]
              : d.slots,
        }
      }),
    )
    markDirty()
  }

  const removeSlot = (dayName: string, slotId: string) => {
    setWeek((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d
        const remaining = d.slots.filter((s) => s.id !== slotId)
        return {
          ...d,
          slots: remaining,
          enabled: remaining.length > 0 ? d.enabled : false,
        }
      }),
    )
    markDirty()
  }

  const openInlineAdd = (dayName: string) => {
    const dayObj = week.find((d) => d.day === dayName)
    const fallbackRange = findFirstAvailableRange(dayObj?.slots ?? [])
    if (!fallbackRange) return
    setCopySourceDay(null)
    setAddingDay(dayName)
    setNewStart(fallbackRange.start)
    setNewEnd(fallbackRange.end)
    setStartMenuOpen(false)
  }

  const confirmInlineAdd = (dayName: string) => {
    const dayObj = week.find((d) => d.day === dayName)
    if (!dayObj || !isRangeValid(dayObj.slots, newStart, newEnd)) return
    setWeek((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d
        const nextSlot: TimeSlot = {
          id: `${d.short.toLowerCase()}-${Date.now()}`,
          start: newStart,
          end: newEnd,
        }
        const insertAt = d.slots.findIndex(
          (s) => timeToMinutes(s.start) > timeToMinutes(nextSlot.start),
        )
        const updatedSlots =
          insertAt === -1
            ? [...d.slots, nextSlot]
            : [...d.slots.slice(0, insertAt), nextSlot, ...d.slots.slice(insertAt)]
        return {
          ...d,
          enabled: true,
          slots: updatedSlots,
        }
      }),
    )
    setAddingDay(null)
    setStartMenuOpen(false)
    markDirty()
  }

  const initCopyPopover = (dayName: string) => {
    setAddingDay(null)
    const source = week.find((d) => d.day === dayName)
    if (!source) return
    const sourceSig = slotsSignature(source)

    const defaults = week
      .filter((d) => d.day !== dayName && slotsSignature(d) !== sourceSig)
      .filter((d) => d.day !== 'Sunday' && d.day !== 'Saturday')
      .map((d) => d.day)

    if (defaults.length === 0) {
      const sat = week.find((d) => d.day === 'Saturday' && slotsSignature(d) !== sourceSig)
      if (sat) defaults.push('Saturday')
    }

    setCopySourceDay(dayName)
    setCopyTargets(defaults)
  }

  const toggleCopyTarget = (dayName: string) => {
    setCopyTargets((prev) =>
      prev.includes(dayName) ? prev.filter((d) => d !== dayName) : [...prev, dayName],
    )
  }

  const applyCopyHours = () => {
    if (!copySourceDay || copyTargets.length === 0) return
    const source = week.find((d) => d.day === copySourceDay)
    if (!source) return

    setWeek((prev) =>
      prev.map((d) =>
        copyTargets.includes(d.day)
          ? {
              ...d,
              enabled: source.enabled,
              slots: source.slots.map((s, idx) => ({
                ...s,
                id: `${d.short.toLowerCase()}-copy-${Date.now()}-${idx}`,
              })),
            }
          : d,
      ),
    )
    setCopySourceDay(null)
    setCopyTargets([])
    markDirty()
  }

  const hasValidPrices =
    Number(video30Price) > 0 &&
    Number.isFinite(Number(video30Price)) &&
    Number(voice15Price) > 0 &&
    Number.isFinite(Number(voice15Price))
  const canSave = isDirty && !isSaving && (activeTab === 'availability' || hasValidPrices)

  const triggerSave = (afterSave?: () => void) => {
    if (activeTab === 'pricing' && !hasValidPrices) return
    setIsSaving(true)
    setPendingLeaveTarget(null)
    setSwitchTabModalOpen(false)
    window.setTimeout(() => {
      setSavedWeek(week)
      setSavedTimezone(timezone)
      setSavedUnavailableRanges(unavailableList)
      setSavedBookingRules({ breakBetween, noticeBefore, bookUpTo })
      setSavedPricing({ video30Price, voice15Price })
      setIsSaving(false)
      setIsDirty(false)
      setShowSavedToast(true)
      if (afterSave) afterSave()
    }, 650)
  }

  const requestLeave = (targetPath: string) => {
    if (isDirty) {
      setPendingLeaveTarget(targetPath)
    } else {
      navigate(targetPath)
    }
  }

  const handleBackToBookings = () => {
    requestLeave('/bookings/calls')
  }

  const handleTabSwitch = (nextTab: 'availability' | 'pricing') => {
    if (nextTab === activeTab) return
    if (isDirty) {
      setSwitchTabModalOpen(true)
    } else {
      setActiveTab(nextTab)
    }
  }

  const existingBlockedDateKeys = unavailableList.flatMap((u) => u.dateKeys)
  const existingBlockedHint =
    unavailableList.length > 0
      ? `${unavailableList[0].dateLabel.replace(/^[A-Z]+/, (m) => m[0] + m.slice(1).toLowerCase())} is already unavailable (${unavailableList[0].note})`
      : undefined

  return (
    <div className="max-w-[980px] mx-auto px-6 py-5 pb-20 relative">
      {/* Back link */}
      <button
        type="button"
        onClick={handleBackToBookings}
        className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#686475] hover:text-[#17161C] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Bookings</span>
      </button>

      {/* Header Row */}
      <header className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[19px] leading-6 font-bold tracking-[-0.02em] text-[#17161C]">
            Availability &amp; pricing
          </h1>
          <p className="mt-0.5 text-[12px] leading-4 text-[#686475]">
            Set when people can book you, and what your calls cost.
          </p>
        </div>

        {/* Timezone shadcn Select + Save availability Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={timezone}
            onValueChange={(val) => {
              setTimezone(val)
              markDirty()
            }}
          >
            <SelectTrigger
              aria-label="Timezone"
              className="h-10 min-w-[186px] rounded-[10px] bg-white border-[#E2E1E7] text-[13px] font-medium text-[#17161C] shadow-none cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#686475] shrink-0" />
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</SelectItem>
              <SelectItem value="America/New_York (EST)">America/New_York (EST)</SelectItem>
              <SelectItem value="Europe/London (GMT)">Europe/London (GMT)</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            disabled={!canSave}
            onClick={() => triggerSave()}
            className={`px-5 h-10 rounded-[10px] text-[13px] font-semibold shadow-none transition-colors ${
              isSaving
                ? 'bg-[#34323F] text-white/90 opacity-100 cursor-wait'
                : canSave
                  ? 'bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] cursor-pointer'
                  : 'bg-[#ECEBE9] text-[#A2A0AC] opacity-100 cursor-not-allowed hover:bg-[#ECEBE9]'
            }`}
          >
            {isSaving ? 'Saving…' : activeTab === 'pricing' ? 'Save pricing' : 'Save availability'}
          </Button>
        </div>
      </header>

      {/* Official shadcn/ui Segmented Pill Tabs: Availability | Pricing */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => handleTabSwitch(val as 'availability' | 'pricing')}
        className="mt-5"
      >
        <TabsList className="h-auto p-1 rounded-[12px] bg-white border border-[#E2E1E7]">
          <TabsTrigger
            value="availability"
            className="inline-flex items-center gap-2 px-4 h-[34px] rounded-[9px] text-[13px] font-semibold text-[#686475] shadow-none cursor-pointer data-[state=active]:bg-[var(--brand-accent)] data-[state=active]:text-white data-[state=active]:shadow-xs"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Availability</span>
          </TabsTrigger>
          <TabsTrigger
            value="pricing"
            className="inline-flex items-center gap-2 px-4 h-[34px] rounded-[9px] text-[13px] font-semibold text-[#686475] shadow-none cursor-pointer data-[state=active]:bg-[var(--brand-accent)] data-[state=active]:text-white data-[state=active]:shadow-xs"
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Pricing</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* TAB 1: AVAILABILITY */}
      {activeTab === 'availability' ? (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left 8 cols: Weekly Hours Card */}
          <section className="lg:col-span-8 rounded-[13px] border border-[#E5E5EA] bg-white p-4">
            <h2 className="text-[14.5px] font-semibold text-[#17161C]">Weekly hours</h2>
            <p className="mt-0.5 text-[12px] leading-[18px] text-[#686475]">
              Set when you&apos;re free. Fans and brands book from these hours — you approve every
              request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.
            </p>

            {/* 7 Day Rows */}
            <div className="mt-5 divide-y divide-[#EFEFF3]">
              {week.map((item) => {
                const isAddingHere = addingDay === item.day
                const isCopyOpenHere = copySourceDay === item.day
                const sourceSig = slotsSignature(item)
                const matchingDays = week.filter(
                  (d) => d.day !== item.day && slotsSignature(d) === sourceSig,
                )

                const copyCtaLabel =
                  copyTargets.length === 1
                    ? `Copy to ${copyTargets[0]}`
                    : `Copy to ${copyTargets.length} days`

                return (
                  <div key={item.day} className="py-3.5 relative">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                        <div className="w-[120px] shrink-0 flex items-center gap-3">
                          <Checkbox
                            id={`day-${item.day}`}
                            checked={item.enabled}
                            onCheckedChange={() => toggleDayEnabled(item.day)}
                            className="w-[18px] h-[18px] rounded-[5px] cursor-pointer"
                          />
                          <Label
                            htmlFor={`day-${item.day}`}
                            className={`text-[13px] font-medium cursor-pointer ${
                              item.enabled ? 'text-[#17161C]' : 'text-[#9A97A4]'
                            }`}
                          >
                            {item.day}
                          </Label>
                        </div>

                        {item.enabled ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {item.slots.map((slot) => (
                              <span
                                key={slot.id}
                                className="group inline-flex items-center gap-1.5 px-3 h-[32px] rounded-[8px] bg-white border border-[#E2E1E7] text-[12px] font-medium text-[#17161C]"
                              >
                                <span>{formatSlotChip(slot)}</span>
                                <button
                                  type="button"
                                  onClick={() => removeSlot(item.day, slot.id)}
                                  aria-label={`Remove ${formatSlotChip(slot)}`}
                                  className="opacity-0 group-hover:opacity-100 -mr-1 text-[#8A8696] hover:text-[#17161C] transition-opacity cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={!findFirstAvailableRange(item.slots)}
                              onClick={() => openInlineAdd(item.day)}
                              aria-label={`Add hours to ${item.day}`}
                              className="w-[32px] h-[32px] rounded-[8px] bg-white border-[#E2E1E7] text-[#5B5868] hover:bg-[#F5F5F7] hover:text-[#17161C] shadow-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[13px] text-[#9A97A4]">Unavailable</span>
                        )}
                      </div>

                      {/* C26 / C26b: Official shadcn Popover for Copy Hours */}
                      <Popover
                        open={isCopyOpenHere}
                        onOpenChange={(open) => {
                          if (open) {
                            initCopyPopover(item.day)
                          } else if (copySourceDay === item.day) {
                            setCopySourceDay(null)
                          }
                        }}
                      >
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`px-2 h-7 rounded-md text-[12.5px] transition-colors cursor-pointer shrink-0 ${
                              isCopyOpenHere
                                ? 'font-bold text-[#17161C]'
                                : 'font-medium text-[#7A7687] hover:text-[#17161C]'
                            }`}
                          >
                            Copy
                          </button>
                        </PopoverTrigger>
                        <PopoverContent
                          align="end"
                          className="w-[285px] rounded-[14px] border-[#E5E5EA] shadow-[0_16px_44px_-10px_rgba(20,19,25,0.18)] p-4"
                        >
                          <p className="text-[14px] font-bold text-[#17161C]">
                            Copy {item.day}&apos;s hours to
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[#7A7687]">
                            {item.enabled
                              ? item.slots.map(formatSlotChip).join(', ')
                              : 'Unavailable'}
                          </p>

                          {matchingDays.length > 0 && (
                            <div className="mt-3 rounded-[9px] bg-[#F5F4F2] px-3 py-2.5 text-[11.5px] leading-[16px] text-[#5B5868]">
                              {matchingDays.map((m) => m.short).join(', ')}{' '}
                              {matchingDays.length === 1 ? 'already has' : 'already have'} these
                              hours — nothing to copy there.
                            </div>
                          )}

                          <div className="mt-3.5 space-y-2.5">
                            {week
                              .filter((d) => d.day !== item.day)
                              .map((target) => {
                                const same = slotsSignature(target) === sourceSig
                                const checked = copyTargets.includes(target.day)
                                return (
                                  <div
                                    key={target.day}
                                    className={`flex items-center justify-between gap-2 text-[13px] ${
                                      same ? 'opacity-50' : ''
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <Checkbox
                                        id={`copy-${item.day}-${target.day}`}
                                        disabled={same}
                                        checked={same ? true : checked}
                                        onCheckedChange={() => toggleCopyTarget(target.day)}
                                        className="w-4 h-4 rounded-[4px]"
                                      />
                                      <Label
                                        htmlFor={`copy-${item.day}-${target.day}`}
                                        className={`font-medium text-[#17161C] ${
                                          same ? 'cursor-not-allowed' : 'cursor-pointer'
                                        }`}
                                      >
                                        {target.day}
                                      </Label>
                                    </div>

                                    {same ? (
                                      <span className="text-[11px] text-[#8A8696]">Same hours</span>
                                    ) : !target.enabled && item.enabled ? (
                                      <span className="text-[11px] text-[#8A8696]">
                                        Turns it on
                                      </span>
                                    ) : null}
                                  </div>
                                )
                              })}
                          </div>

                          <p className="mt-3.5 text-[11px] text-[#8A8696]">
                            Replaces the hours on the days you pick.
                          </p>

                          <div className="mt-4 flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setCopySourceDay(null)}
                              className="px-3.5 h-8 rounded-[8px] border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              disabled={copyTargets.length === 0}
                              onClick={applyCopyHours}
                              className={`px-3.5 h-8 rounded-[8px] text-[12px] font-semibold shadow-none transition-colors ${
                                copyTargets.length === 0
                                  ? 'bg-[#E4E3E8] text-[#9A97A4] opacity-100 cursor-not-allowed'
                                  : 'bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] cursor-pointer'
                              }`}
                            >
                              {copyCtaLabel}
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* C25: Inline + Add hours edit row */}
                    {isAddingHere &&
                      (() => {
                        const validEnds = getValidEndOptions(item.slots, newStart)
                        const canConfirm = isRangeValid(item.slots, newStart, newEnd)
                        return (
                          <div className="mt-2.5 pl-0 sm:pl-[132px]">
                            <div className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-[10px] bg-[#F5F4F1]">
                              <Popover open={startMenuOpen} onOpenChange={setStartMenuOpen}>
                                <PopoverTrigger asChild>
                                  <button
                                    type="button"
                                    aria-label="Start time"
                                    className="h-[34px] px-3 rounded-[8px] bg-white border-[1.5px] border-[#17161C] text-[13px] font-semibold text-[#17161C] inline-flex items-center gap-2 cursor-pointer"
                                  >
                                    <span>{newStart}</span>
                                    <ChevronDown className="w-3.5 h-3.5 text-[#5B5868]" />
                                  </button>
                                </PopoverTrigger>
                                <PopoverContent
                                  align="start"
                                  className="w-[205px] rounded-[12px] border-[#E5E5EA] p-0 overflow-hidden shadow-xl"
                                >
                                  <div className="py-1 max-h-[240px] overflow-y-auto">
                                    {TIME_OPTIONS.slice(0, -1).map((slotTime) => {
                                      const inUse = isStartTimeInUse(item.slots, slotTime)
                                      const selected = slotTime === newStart
                                      return (
                                        <button
                                          key={slotTime}
                                          type="button"
                                          disabled={inUse}
                                          onClick={() => {
                                            setNewStart(slotTime)
                                            const nextValidEnds = getValidEndOptions(
                                              item.slots,
                                              slotTime,
                                            )
                                            if (!nextValidEnds.includes(newEnd)) {
                                              setNewEnd(pickDefaultEnd(nextValidEnds, slotTime))
                                            }
                                            setStartMenuOpen(false)
                                          }}
                                          className={`w-full px-3.5 py-2 text-[13px] flex items-center justify-between ${
                                            inUse
                                              ? 'text-[#B8B6C2] cursor-not-allowed'
                                              : selected
                                                ? 'bg-[#F0EFEA] font-semibold text-[#17161C] cursor-pointer'
                                                : 'text-[#17161C] hover:bg-[#F7F7F9] cursor-pointer'
                                          }`}
                                        >
                                          <span>{slotTime}</span>
                                          {inUse ? (
                                            <span className="text-[11px] font-medium text-[#B8B6C2]">
                                              In use
                                            </span>
                                          ) : selected ? (
                                            <Check className="w-3.5 h-3.5 text-[#17161C]" />
                                          ) : null}
                                        </button>
                                      )
                                    })}
                                  </div>
                                  <div className="px-3.5 py-2 border-t border-[#EFEFF3] text-[11px] leading-4 text-[#8A8696]">
                                    Times already in your hours are greyed out.
                                  </div>
                                </PopoverContent>
                              </Popover>

                              <span className="text-[#8A8696]">–</span>

                              <Select value={newEnd} onValueChange={setNewEnd}>
                                <SelectTrigger
                                  aria-label="End time"
                                  className="h-[34px] w-[108px] rounded-[8px] bg-white border-[#E2E1E7] text-[13px] font-medium text-[#17161C] shadow-none cursor-pointer"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {validEnds.map((t) => (
                                    <SelectItem key={t} value={t}>
                                      {t}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Button
                                type="button"
                                size="icon"
                                disabled={!canConfirm}
                                onClick={() => confirmInlineAdd(item.day)}
                                aria-label="Confirm hours"
                                className="w-[34px] h-[34px] rounded-[8px] bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setAddingDay(null)
                                  setStartMenuOpen(false)
                                }}
                                aria-label="Cancel add hours"
                                className="w-[34px] h-[34px] rounded-[8px] bg-[#ECEBE7] text-[#5B5868] hover:bg-[#E2E0DA] cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        )
                      })()}
                  </div>
                )
              })}
            </div>

            {/* Bottom Shield Info Banner */}
            <div className="mt-5 rounded-[12px] bg-[#F5F5F7] px-4 py-3.5 flex items-start gap-3 text-[12px] leading-[18px] text-[#5B5868]">
              <Shield className="w-4 h-4 text-[#4F4C5B] shrink-0 mt-0.5" strokeWidth={1.7} />
              <span>
                Changes to your hours only apply to new bookings — calls already booked won&apos;t
                change. Every request needs your approval, and unanswered requests expire after 48h
                or 2h before the call.
              </span>
            </div>
          </section>

          {/* Right 4 cols: Unavailable Days + Booking Rules + Barter Collaborations */}
          <aside className="lg:col-span-4 space-y-5">
            {/* 1. Unavailable days */}
            <div className="rounded-[14px] border border-[#E5E5EA] bg-white p-4">
              <h2 className="text-[14px] font-semibold text-[#17161C]">Unavailable days</h2>
              <p className="mt-1 text-[11.5px] leading-[17px] text-[#686475]">
                No one can book you on these days. If your AI agent is on, it still takes brand
                calls.
              </p>

              <div className="mt-3.5 space-y-2">
                {unavailableList.map((u) => {
                  const firstSpace = u.dateLabel.indexOf(' ')
                  const monthPart = firstSpace > -1 ? u.dateLabel.slice(0, firstSpace) : u.dateLabel
                  const dayPart = firstSpace > -1 ? u.dateLabel.slice(firstSpace + 1) : ''
                  return (
                    <div
                      key={u.id}
                      className="rounded-[10px] bg-[#F3F3F5] px-3 py-2.5 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="text-center shrink-0 min-w-[40px]">
                          <p className="text-[9px] font-semibold uppercase text-[#8A8696]">
                            {monthPart}
                          </p>
                          <p className="text-[12.5px] leading-4 font-bold text-[#17161C]">
                            {dayPart}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold text-[#17161C] truncate">
                            {u.note}
                          </p>
                          <p className="text-[11px] text-[#7A7687]">Unavailable all day</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUnavailableList((prev) => prev.filter((item) => item.id !== u.id))
                          markDirty()
                        }}
                        aria-label={`Remove ${u.note}`}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8A8696] hover:text-[#17161C] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowUnavailableModal(true)}
                className="mt-3 w-full h-9 rounded-[9px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
              >
                Add unavailable days
              </Button>
            </div>

            {/* 2. Booking rules (Official shadcn Selects) */}
            <div className="rounded-[14px] border border-[#E5E5EA] bg-white p-4">
              <h2 className="text-[14px] font-semibold text-[#17161C]">Booking rules</h2>
              <p className="mt-1 text-[11.5px] text-[#686475]">
                Recommended settings — most creators keep these.
              </p>

              <div className="mt-3.5 space-y-2.5 text-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#2B2836] font-medium">Break between calls</span>
                  <Select
                    value={breakBetween}
                    onValueChange={(val) => {
                      setBreakBetween(val)
                      markDirty()
                    }}
                  >
                    <SelectTrigger
                      aria-label="Break between calls"
                      className="h-8 w-auto min-w-[92px] rounded-[8px] border-0 bg-[#F3F3F5] text-[12.5px] font-medium text-[#17161C] shadow-none cursor-pointer"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15 min">15 min</SelectItem>
                      <SelectItem value="30 min">30 min</SelectItem>
                      <SelectItem value="No break">No break</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#2B2836] font-medium">Notice before a booking</span>
                  <Select
                    value={noticeBefore}
                    onValueChange={(val) => {
                      setNoticeBefore(val)
                      markDirty()
                    }}
                  >
                    <SelectTrigger
                      aria-label="Notice before a booking"
                      className="h-8 w-auto min-w-[96px] rounded-[8px] border-0 bg-[#F3F3F5] text-[12.5px] font-medium text-[#17161C] shadow-none cursor-pointer"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12 hours">12 hours</SelectItem>
                      <SelectItem value="24 hours">24 hours</SelectItem>
                      <SelectItem value="48 hours">48 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#2B2836] font-medium">Book up to</span>
                  <Select
                    value={bookUpTo}
                    onValueChange={(val) => {
                      setBookUpTo(val)
                      markDirty()
                    }}
                  >
                    <SelectTrigger
                      aria-label="Book up to"
                      className="h-8 w-auto min-w-[126px] rounded-[8px] border-0 bg-[#F3F3F5] text-[12.5px] font-medium text-[#17161C] shadow-none cursor-pointer"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="14 days ahead">14 days ahead</SelectItem>
                      <SelectItem value="30 days ahead">30 days ahead</SelectItem>
                      <SelectItem value="60 days ahead">60 days ahead</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBreakBetween('15 min')
                  setNoticeBefore('24 hours')
                  setBookUpTo('30 days ahead')
                  markDirty()
                }}
                className="mt-3.5 text-[12px] font-semibold text-[#2B2836] hover:opacity-75 cursor-pointer"
              >
                Reset to recommended
              </button>
            </div>

            {/* 3. Barter collaborations */}
            <div className="rounded-[14px] border border-[#E5E5EA] bg-white p-4">
              <h2 className="text-[14px] font-semibold text-[#17161C]">Barter collaborations</h2>
              <p className="mt-1 text-[11.5px] leading-[17px] text-[#686475]">
                Whether brands can offer you a product-exchange deal instead of a paid one — based
                on your Instagram follower count.
              </p>
              <p className="mt-2.5 flex items-center gap-2 text-[11.5px] font-semibold text-[#17161C]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#17161C] shrink-0" />
                <span>Available to you — under 10,000 Instagram followers</span>
              </p>
              <p className="mt-2 text-[11.5px] leading-[17px] text-[#686475]">
                AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those
                yourself.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        /* TAB 2: PRICING */
        <div className="mt-5 max-w-2xl rounded-[14px] border border-[#E5E5EA] bg-white p-5 space-y-4">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#17161C]">1:1 Call Pricing</h2>
            <p className="mt-0.5 text-[12px] text-[#686475]">
              Set what fans pay for video and voice calls. You can update prices anytime.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="block text-[12px] font-semibold text-[#17161C] mb-1.5">
                Video call · 30 min (₹)
              </Label>
              <Input
                type="number"
                min={1}
                value={video30Price}
                onChange={(e) => {
                  const val = e.target.value
                  if (val === '' || Number(val) >= 0) {
                    setVideo30Price(val)
                    markDirty()
                  }
                }}
                className="w-full h-10 px-3 rounded-[9px] border-[#E2E1E7] text-[13px] font-semibold text-[#17161C] shadow-none"
              />
            </div>
            <div>
              <Label className="block text-[12px] font-semibold text-[#17161C] mb-1.5">
                Voice call · 15 min (₹)
              </Label>
              <Input
                type="number"
                min={1}
                value={voice15Price}
                onChange={(e) => {
                  const val = e.target.value
                  if (val === '' || Number(val) >= 0) {
                    setVoice15Price(val)
                    markDirty()
                  }
                }}
                className="w-full h-10 px-3 rounded-[9px] border-[#E2E1E7] text-[13px] font-semibold text-[#17161C] shadow-none"
              />
            </div>
          </div>
          {!hasValidPrices && (
            <p role="alert" className="text-[12px] font-medium text-[#D1342F]">
              Please enter a valid price greater than ₹0 for both call types.
            </p>
          )}
        </div>
      )}

      {/* Floating Bottom-Right Rounded-Full Booking Page Pill */}
      <div className="fixed bottom-4 right-5 z-30 rounded-full bg-white border border-[#E5E5EA] shadow-[0_12px_32px_-8px_rgba(20,19,25,0.16)] pl-3.5 pr-2 py-1.5 flex items-center gap-2.5">
        <Globe className="w-3.5 h-3.5 text-[#4F4C5B] shrink-0" />
        <div className="leading-tight">
          <p className="text-[10px] text-[#8A8696]">Your booking page</p>
          <p className="text-[12px] font-semibold text-[#17161C]">creator.link/{bookingSlug}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            navigator.clipboard?.writeText(`https://creator.link/${bookingSlug}`).catch(() => {})
            setCopiedBookingLink(true)
            window.setTimeout(() => setCopiedBookingLink(false), 1800)
          }}
          className="px-3 h-7.5 rounded-full border-[#E2E1E7] text-[11.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
        >
          {copiedBookingLink ? 'Copied' : 'Copy'}
        </Button>
        <Button
          type="button"
          onClick={() => requestLeave('/auth/website-preview')}
          className="px-3.5 h-7.5 rounded-full bg-[var(--brand-accent)] text-white text-[11.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer"
        >
          <ArrowUpRight className="w-3.5 h-3.5" />
          <span>Open</span>
        </Button>
      </div>

      {/* C27: Add Unavailable Days shadcn Dialog */}
      {showUnavailableModal && (
        <Suspense fallback={null}>
          <UnavailableDaysModal
            open={showUnavailableModal}
            existingBlockedDateKeys={existingBlockedDateKeys}
            existingBlockedHint={existingBlockedHint}
            onClose={() => setShowUnavailableModal(false)}
            onAdd={(item) => {
              setUnavailableList((prev) => [...prev, item])
              setShowUnavailableModal(false)
              markDirty()
            }}
          />
        </Suspense>
      )}

      {/* C40b: Changes Saved Emerald Green Toast */}
      {showSavedToast && (
        <div
          role="status"
          onClick={() => setShowSavedToast(false)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-[10px] bg-[#248A5A] text-white text-[12.5px] font-medium whitespace-nowrap shadow-[0_10px_28px_rgba(23,22,28,0.22),0_4px_10px_rgba(23,22,28,0.12)] cursor-pointer"
        >
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          <span>
            {activeTab === 'pricing' ? 'Pricing saved' : 'Availability saved'} · Your booked calls
            stay as they are
          </span>
        </div>
      )}

      {/* C41 (Leaving page) & C42 (Switching tab) Official shadcn Dialog */}
      <Dialog
        open={unsavedModal !== 'none'}
        onOpenChange={(open) => {
          if (!open) {
            setPendingLeaveTarget(null)
            setSwitchTabModalOpen(false)
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[410px] rounded-[16px] border-[#E5E5EA] p-5 sm:p-6 gap-0"
        >
          <DialogHeader className="text-left space-y-1.5">
            <DialogTitle className="text-[17px] leading-6 font-semibold text-[#17161C]">
              {activeTab === 'pricing'
                ? 'Save changes to pricing?'
                : 'Save changes to availability?'}
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-5 text-[#686475]">
              {unsavedModal === 'leave'
                ? activeTab === 'pricing'
                  ? "You changed your call pricing. If you leave now, these changes won't be saved."
                  : "You changed your weekly hours. If you leave now, these changes won't be saved."
                : activeTab === 'pricing'
                  ? "You changed your call pricing. Save them before you switch to Availability, or they'll be lost."
                  : "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const target = pendingLeaveTarget ?? '/bookings/calls'
                revertToSaved()
                setPendingLeaveTarget(null)
                setSwitchTabModalOpen(false)
                if (unsavedModal === 'leave') {
                  if (target === '__logout__') {
                    logout()
                    navigate('/')
                  } else {
                    navigate(target)
                  }
                } else {
                  setActiveTab(activeTab === 'availability' ? 'pricing' : 'availability')
                }
              }}
              className="h-10 rounded-[9px] bg-white border-[#E2E1E7] text-[12.5px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
            >
              Discard
            </Button>
            <Button
              type="button"
              disabled={activeTab === 'pricing' && !hasValidPrices}
              onClick={() => {
                const target = pendingLeaveTarget ?? '/bookings/calls'
                if (unsavedModal === 'leave') {
                  triggerSave(() => {
                    if (target === '__logout__') {
                      logout()
                      navigate('/')
                    } else {
                      navigate(target)
                    }
                  })
                } else {
                  triggerSave(() =>
                    setActiveTab(activeTab === 'availability' ? 'pricing' : 'availability'),
                  )
                }
              }}
              className="h-10 rounded-[9px] bg-[var(--brand-accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--brand-accent-hover)] shadow-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {unsavedModal === 'leave'
                ? 'Save and leave'
                : activeTab === 'pricing'
                  ? 'Save pricing'
                  : 'Save availability'}
            </Button>
          </div>

          <div className="mt-3.5 text-center">
            <button
              type="button"
              onClick={() => {
                setPendingLeaveTarget(null)
                setSwitchTabModalOpen(false)
              }}
              className="text-[12px] font-semibold text-[#2B2836] hover:opacity-75 cursor-pointer"
            >
              {unsavedModal === 'leave'
                ? 'Keep editing'
                : activeTab === 'pricing'
                  ? 'Stay on Pricing'
                  : 'Stay on Availability'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

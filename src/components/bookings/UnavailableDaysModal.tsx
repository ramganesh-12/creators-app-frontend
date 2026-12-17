import { useState } from 'react'
import { type DateRange } from 'react-day-picker'
import { AlertTriangle, Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface UnavailableRangeItem {
  id: string
  dateLabel: string
  note: string
  dateKeys: string[]
}

interface UnavailableDaysModalProps {
  open: boolean
  existingBlockedDateKeys: string[]
  existingBlockedHint?: string
  onClose: () => void
  onAdd: (item: UnavailableRangeItem) => void
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, amount: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + amount)
}

export function toDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function UnavailableDaysModal({
  open,
  existingBlockedDateKeys,
  existingBlockedHint,
  onClose,
  onAdd,
}: UnavailableDaysModalProps) {
  const [todayStart] = useState(() => startOfDay(new Date()))
  const currentMonth = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1)
  const call1Date = addDays(todayStart, 5)
  const call2Date = addDays(todayStart, 6)

  // Default selection: 3 upcoming days starting 4 days from today (includes both demo booked calls)
  const [range, setRange] = useState<DateRange | undefined>({
    from: addDays(todayStart, 4),
    to: addDays(todayStart, 6),
  })
  const [note, setNote] = useState('Goa shoot')

  const fromDate = range?.from
  const toDate = range?.to ?? range?.from

  const selectedDateKeys: string[] = []
  if (fromDate && toDate) {
    const startMs = startOfDay(fromDate).getTime()
    const endMs = startOfDay(toDate).getTime()
    const dayMs = 24 * 60 * 60 * 1000
    for (let t = startMs; t <= endMs; t += dayMs) {
      selectedDateKeys.push(toDateKey(new Date(t)))
    }
  }

  const affectedCalls = [
    ...(selectedDateKeys.includes(toDateKey(call1Date))
      ? [{ name: 'Ananya Rao', meta: `${formatShortDate(call1Date)} · 6:00 PM · Voice` }]
      : []),
    ...(selectedDateKeys.includes(toDateKey(call2Date))
      ? [{ name: 'Mamaearth', meta: `${formatShortDate(call2Date)} · 2:00 PM · Video` }]
      : []),
  ]

  const rangeSummaryText =
    fromDate && toDate
      ? fromDate.getTime() === toDate.getTime()
        ? `${formatShortDate(fromDate)} · 1 day unavailable`
        : `${formatShortDate(fromDate)} – ${formatShortDate(toDate)} · ${selectedDateKeys.length || 1} days unavailable`
      : 'Select one or more dates'

  const handleSubmit = () => {
    if (!fromDate || !toDate) return
    const startDay = fromDate.getDate()
    const endDay = toDate.getDate()
    const startMonthShort = fromDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
    const endMonthShort = toDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()

    let dateLabel = `${startMonthShort} ${startDay}`
    if (startOfDay(fromDate).getTime() !== startOfDay(toDate).getTime()) {
      dateLabel =
        startMonthShort === endMonthShort && fromDate.getFullYear() === toDate.getFullYear()
          ? `${startMonthShort} ${startDay}–${endDay}`
          : `${startMonthShort} ${startDay}–${endMonthShort} ${endDay}`
    }

    onAdd({
      id: `unavail-${Date.now()}`,
      dateLabel,
      note: note.trim() || 'Unavailable',
      dateKeys: selectedDateKeys,
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <DialogContent className="max-w-[400px] max-h-[calc(100vh-24px)] overflow-y-auto rounded-[16px] border-[#E5E5EA] p-4 gap-0">
        <DialogHeader className="text-left space-y-0.5 pr-6">
          <DialogTitle className="text-[15.5px] leading-5 font-semibold text-[#17161C]">
            Add unavailable days
          </DialogTitle>
          <DialogDescription className="text-[11.5px] leading-4 text-[#7A7687]">
            Pick the days you&apos;re not available. No one can book you on these days.
          </DialogDescription>
        </DialogHeader>

        {/* Official shadcn/ui Range Calendar (react-day-picker) */}
        <div className="mt-2.5 rounded-[10px] border border-[#E5E5EA] px-2.5 py-2">
          <Calendar
            mode="range"
            defaultMonth={currentMonth}
            startMonth={currentMonth}
            weekStartsOn={1}
            showOutsideDays={false}
            excludeDisabled
            selected={range}
            onSelect={setRange}
            disabled={(date) =>
              startOfDay(date) < todayStart || existingBlockedDateKeys.includes(toDateKey(date))
            }
            className="w-full p-0 [--cell-size:28px]"
            classNames={{
              root: 'w-full',
              months: 'relative flex flex-col w-full',
              month: 'flex w-full flex-col gap-1',
              month_caption: 'flex h-7 w-full items-center justify-center px-7',
              caption_label: 'text-[12.5px] font-semibold text-[#17161C]',
              button_previous: 'h-6 w-6 p-0 flex items-center justify-center',
              button_next: 'h-6 w-6 p-0 flex items-center justify-center',
              weekday: 'flex-1 text-[10px] font-medium text-[#8A8696] text-center',
              week: 'mt-0.5 flex w-full gap-0.5',
              day: 'group/day relative h-[28px] flex-1 p-0 text-center select-none',
              day_button: 'aspect-auto h-[28px] w-full text-[11.5px] font-medium rounded-[6px]',
              range_start: 'rounded-[6px] bg-[var(--brand-accent)] text-white',
              range_middle: 'rounded-[4px] bg-[var(--brand-accent-soft)] text-[#17161C]',
              range_end: 'rounded-[6px] bg-[var(--brand-accent)] text-white',
            }}
          />

          {existingBlockedHint && (
            <p className="mt-1.5 px-1 text-[10px] text-[#8A8696]">{existingBlockedHint}</p>
          )}
        </div>

        {/* Full-width Selected Range Summary Pill */}
        <div className="mt-2.5 w-full flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-[#F5F4F2] text-[11.5px] font-semibold text-[#17161C]">
          <CalendarIcon className="w-3.5 h-3.5 text-[#4F4C5B] shrink-0" />
          <span>{rangeSummaryText}</span>
        </div>

        {/* Optional Note */}
        <div className="mt-2.5">
          <Label
            htmlFor="unavailable-note"
            className="block text-[11.5px] font-semibold text-[#17161C] mb-1"
          >
            Note for yourself <span className="font-normal text-[#7A7687]">(optional)</span>
          </Label>
          <Input
            id="unavailable-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Travelling, Goa shoot"
            className="w-full h-8 px-2.5 rounded-[8px] border-[#E2E1E7] text-[12px] text-[#17161C] placeholder:text-[#9A97A4] shadow-none focus-visible:ring-0 focus-visible:border-[#17161C]"
          />
        </div>

        {/* Soft Peach-Amber Warning Callout (exact C27) */}
        {affectedCalls.length > 0 && (
          <div className="mt-2.5 rounded-[9px] bg-[#FFF4E5] px-3 py-2 text-[11px] leading-[15px]">
            <div className="flex items-center gap-1.5 font-semibold text-[#B45309]">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>
                {affectedCalls.length} booked{' '}
                {affectedCalls.length === 1 ? 'call falls' : 'calls fall'} on these days
              </span>
            </div>
            <div className="mt-1 space-y-0.5">
              {affectedCalls.map((call) => (
                <p key={call.name} className="text-[11px]">
                  <span className="font-semibold text-[#17161C]">{call.name}</span>{' '}
                  <span className="text-[#686475] ml-1">{call.meta}</span>
                </p>
              ))}
            </div>
            <p className="mt-1 text-[#B45309]/90 leading-[14.5px]">
              These calls stay booked. If you can&apos;t make one, cancel it from Upcoming —
              they&apos;ll get your booking link to pick another time.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-3 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="px-3.5 h-8 rounded-[8px] bg-white border-[#E2E1E7] text-[12px] font-semibold text-[#17161C] hover:bg-[#F7F7F9] shadow-none cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!fromDate}
            onClick={handleSubmit}
            className={`px-3.5 h-8 rounded-[8px] text-[12px] font-semibold shadow-none transition-colors ${
              !fromDate
                ? 'bg-[#E4E3E8] text-[#9A97A4] opacity-100 cursor-not-allowed'
                : 'bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] cursor-pointer'
            }`}
          >
            Add unavailable days
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

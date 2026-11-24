import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface LiquidDatePickerProps {
  label?: React.ReactNode
  value?: string // format: YYYY-MM-DD
  onChange?: (date: string) => void
  placeholder?: string
  error?: string
  helperText?: string
  disabled?: boolean
  className?: string
  minDate?: string
  maxDate?: string
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export const LiquidDatePicker: React.FC<LiquidDatePickerProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Pilih tanggal...',
  error,
  helperText,
  disabled = false,
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  // Initialize view year & month safely
  const [viewDate, setViewDate] = React.useState(() => {
    const d = value ? new Date(value) : new Date()
    return {
      year: isNaN(d.getTime()) ? 2026 : d.getFullYear(),
      month: isNaN(d.getTime()) ? 10 : d.getMonth(),
    }
  })
  const [prevValue, setPrevValue] = React.useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    if (value) {
      const d = new Date(value)
      if (!isNaN(d.getTime())) {
        setViewDate({ year: d.getFullYear(), month: d.getMonth() })
      }
    }
  }

  const { year: viewYear, month: viewMonth } = viewDate
  const [todayString] = React.useState(() => {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  })

  // Close on outside click or Escape
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on Escape key while the popover is open (attached on mount so an
  // early Escape during first commit is never missed; closing an already
  // closed popover is a no-op state update)
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  // Days matrix
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay()

  const handlePrevMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 }
      }
      return { year: prev.year, month: prev.month - 1 }
    })
  }

  const handleNextMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 }
      }
      return { year: prev.year, month: prev.month + 1 }
    })
  }

  const handleSelectDay = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    const selected = `${viewYear}-${m}-${d}`
    onChange?.(selected)
    setIsOpen(false)
  }

  const setPreset = (offsetDays: number) => {
    const d = new Date()
    d.setDate(d.getDate() + offsetDays)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    onChange?.(`${year}-${month}-${day}`)
    setIsOpen(false)
  }

  // Format display
  const formattedDisplay = React.useMemo(() => {
    if (!value) return ''
    const parts = value.split('-')
    if (parts.length !== 3) return value
    const year = parts[0]
    const month = MONTH_NAMES[parseInt(parts[1], 10) - 1]
    const day = parts[2]
    return `${day} ${month} ${year}`
  }, [value])

  return (
    <div className={cn('w-full space-y-1.5', className)} ref={containerRef}>
      {label && (
        <label className="form-label">
          {label}
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-invalid={Boolean(error)}
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            'form-control w-full flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[48px] text-sm text-left outline-none cursor-pointer',
            isOpen
              ? 'is-open'
              : '',
            error && 'border-rose-400 ring-rose-400/20',
            disabled && 'opacity-60 cursor-not-allowed bg-slate-100/50'
          )}
        >
          <div className="flex items-center gap-2.5 truncate">
            <CalendarIcon className="w-4 h-4 text-[#317CB3] shrink-0" />
            {formattedDisplay ? (
              <span className="text-black font-medium truncate">
                {formattedDisplay}
              </span>
            ) : (
              <span className="text-slate-500 truncate">{placeholder}</span>
            )}
          </div>

        </button>
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange?.('')}
            aria-label="Hapus tanggal"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-1 rounded-md text-slate-400 hover:text-[#317CB3]"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}

        {/* Calendar Popover */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 4, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.2, ease: PREMIUM_EASING }}
              role="dialog" aria-label="Pilih tanggal kunjungan" className="calendar-popover absolute z-50 w-76 rounded-xl bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-[0_16px_36px_-10px_rgba(18,44,69,0.12)] p-3.5"
            >
              {/* Presets */}
              <div className="flex items-center gap-1.5 pb-2.5 mb-2.5 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreset(0)}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-[#317CB3]/15 hover:text-[#317CB3] transition-colors"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => setPreset(-1)}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-[#317CB3]/15 hover:text-[#317CB3] transition-colors"
                >
                  Kemarin
                </button>
                <button
                  type="button"
                  onClick={() => setPreset(1)}
                  className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-[#317CB3]/15 hover:text-[#317CB3] transition-colors"
                >
                  Besok
                </button>
              </div>

              {/* Month & Year Header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-bold text-black">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Weekday headers */}
              <div className="grid grid-cols-7 gap-1 text-center mb-1">
                {DAY_LABELS.map((day) => (
                  <span
                    key={day}
                     className="text-xs font-semibold text-slate-500 py-1"
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1
                  const m = String(viewMonth + 1).padStart(2, '0')
                  const d = String(dayNum).padStart(2, '0')
                  const dayString = `${viewYear}-${m}-${d}`
                  const isSelected = value === dayString
                  const isToday = todayString === dayString

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      onClick={() => handleSelectDay(dayNum)}
                      className={cn(
                        'h-8 w-8 text-xs rounded-lg flex items-center justify-center transition-colors font-medium outline-none cursor-pointer',
                        isSelected
                          ? 'bg-[#317CB3] text-white shadow-[0_2px_8px_rgba(49,124,179,0.4)]'
                          : isToday
                          ? 'text-[#317CB3] font-bold border border-[#317CB3]/40'
                          : 'text-slate-700 hover:bg-slate-100'
                      )}
                    >
                      {dayNum}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18, ease: PREMIUM_EASING }}
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-rose-500"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </motion.p>
        ) : helperText ? (
          <p className="text-xs text-slate-500">{helperText}</p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

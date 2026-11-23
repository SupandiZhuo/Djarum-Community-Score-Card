import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, ChevronDown, Search, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface SelectOption {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
}

export interface LiquidSelectProps {
  label?: string
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  error?: string
  helperText?: string
  searchable?: boolean
  disabled?: boolean
  className?: string
  prefixIcon?: React.ReactNode
}

export const LiquidSelect: React.FC<LiquidSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Pilih salah satu...',
  error,
  helperText,
  searchable = false,
  disabled = false,
  className,
  prefixIcon,
}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [highlightedIndex, setHighlightedIndex] = React.useState<number>(-1)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const selectedOption = options.find((opt) => opt.value === value)

  const filteredOptions = React.useMemo(() => {
    if (!searchable || !search.trim()) return options
    const query = search.toLowerCase()
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.description?.toLowerCase().includes(query)
    )
  }, [options, search, searchable])

  const closeDropdown = React.useCallback(() => {
    setIsOpen(false)
    setSearch('')
    setHighlightedIndex(-1)
  }, [])

  // Close on outside click
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [closeDropdown])

  // Auto focus search input when opened
  React.useEffect(() => {
    if (isOpen && searchable) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen, searchable])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      closeDropdown()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      )
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        const chosen = filteredOptions[highlightedIndex]
        onChange?.(chosen.value)
        closeDropdown()
      }
    }
  }

  return (
    <div className={cn('w-full space-y-1.5', className)} ref={containerRef}>
      {label && (
        <label className="form-label">
          {label}
        </label>
      )}

      <div className="relative">
        {/* Trigger Button */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-invalid={Boolean(error)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={cn(
            'form-control w-full flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[48px] text-sm text-left outline-none cursor-pointer',
            isOpen
              ? 'is-open'
              : '',
            error && 'border-rose-400 ring-rose-400/20',
            disabled && 'opacity-60 cursor-not-allowed bg-slate-100/50'
          )}
        >
          <div className="flex items-center gap-2 truncate">
            {prefixIcon && <span className="text-slate-400 shrink-0">{prefixIcon}</span>}
            {selectedOption ? (
              <span className="flex items-center gap-2 truncate text-black font-medium">
                {selectedOption.icon && <span className="shrink-0">{selectedOption.icon}</span>}
                {selectedOption.label}
              </span>
            ) : (
              <span className="text-slate-500 truncate">{placeholder}</span>
            )}
          </div>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0',
              isOpen && 'rotate-180 text-[#317CB3]'
            )}
          />
        </button>

        {/* Dropdown Popover */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 4, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.2, ease: PREMIUM_EASING }}
              className="absolute z-50 w-full left-0 right-0 rounded-xl overflow-hidden bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-[0_16px_36px_-8px_rgba(18,44,69,0.12)] p-1.5"
            >
              {searchable && (
                <div className="p-1 mb-1 border-b border-slate-100 relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari..."
                    className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg bg-slate-100/70 outline-none text-black placeholder:text-slate-400"
                  />
                </div>
              )}

              <div className="max-h-56 overflow-y-auto space-y-0.5" role="listbox">
                {filteredOptions.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500">
                    Tidak ada hasil ditemukan
                  </div>
                ) : (
                  filteredOptions.map((option, index) => {
                    const isSelected = option.value === value
                    const isHighlighted = highlightedIndex === index

                    return (
                      <div
                        key={option.value}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onChange?.(option.value)
                          closeDropdown()
                        }}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        className={cn(
                          'flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors duration-150 select-none',
                          isSelected
                            ? 'bg-[#317CB3]/10 text-[#317CB3] font-medium'
                            : isHighlighted
                            ? 'bg-slate-100 text-black'
                            : 'text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {option.icon && <span className="shrink-0">{option.icon}</span>}
                          <div>
                            <div className="truncate">{option.label}</div>
                            {option.description && (
                              <div className="text-xs text-slate-500 font-normal truncate">
                                {option.description}
                              </div>
                            )}
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#317CB3] shrink-0" />}
                      </div>
                    )
                  })
                )}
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

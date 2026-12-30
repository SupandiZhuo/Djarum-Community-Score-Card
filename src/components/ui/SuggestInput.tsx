import * as React from 'react'
import { cn } from '@/lib/utils'
import { LiquidInput } from '@/components/ui/Input'

export interface LiquidSuggestInputProps {
  label: React.ReactNode
  placeholder?: string
  prefixIcon?: React.ReactNode
  value: string
  onChange: (value: string) => void
  getSuggestions: (text: string) => string[]
  listLabel: string
  error?: string
  helperText?: string
}

export const LiquidSuggestInput: React.FC<LiquidSuggestInputProps> = ({
  label,
  placeholder,
  prefixIcon,
  value,
  onChange,
  getSuggestions,
  listLabel,
  error,
  helperText,
}) => {
  const listId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [isOpen, setIsOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(-1)

  const suggestions = React.useMemo(
    () => getSuggestions(value),
    [getSuggestions, value]
  )
  const showList = isOpen && suggestions.length > 0

  React.useEffect(() => {
    if (!showList || activeIndex < 0) return

    listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [showList, activeIndex])

  const close = () => {
    setIsOpen(false)
    setActiveIndex(-1)
  }

  const change = (text: string) => {
    onChange(text)
    setIsOpen(true)
    setActiveIndex(-1)
  }

  const select = (name: string) => {
    onChange(name)
    close()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (suggestions.length === 0) return

      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1

      if (!showList) {
        setIsOpen(true)
        setActiveIndex(step === 1 ? 0 : suggestions.length - 1)
        return
      }

      // -1 berarti kembali ke teks yang diketik.
      const slots = suggestions.length + 1
      setActiveIndex((prev) => ((prev + 1 + step + slots) % slots) - 1)
    } else if (e.key === 'Enter' && showList && activeIndex >= 0) {
      e.preventDefault()
      select(suggestions[activeIndex])
    } else if (e.key === 'Escape' && showList) {
      e.preventDefault()
      close()
    }
  }

  return (
    <div className="relative">
      <LiquidInput
        ref={inputRef}
        label={label}
        placeholder={placeholder}
        prefixIcon={prefixIcon}
        value={value}
        onChange={(e) => change(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={close}
        clearable
        onClear={() => {
          onChange('')
          close()
          inputRef.current?.focus()
        }}
        error={error}
        helperText={showList ? undefined : helperText}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={
          showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
      />

      {showList && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={listLabel}
          // Fokus harus tetap di input, kalau tidak daftar tertutup sebelum klik terbaca.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-60 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-1 shadow-[0_16px_36px_-10px_rgba(18,44,69,0.12)]"
        >
          {suggestions.map((name, index) => (
            <li
              key={name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => select(name)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-[#182333] hover:bg-slate-100',
                index === activeIndex && 'bg-[#E8F3FB] hover:bg-[#E8F3FB]'
              )}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

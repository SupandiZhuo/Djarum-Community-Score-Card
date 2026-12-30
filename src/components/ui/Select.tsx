import * as React from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface LiquidSelectOption {
  value: string
  label: string
}

export interface LiquidSelectProps {
  label: React.ReactNode
  placeholder: string
  options: LiquidSelectOption[]
  value: string
  onChange: (value: string) => void
  error?: string
  prefixIcon?: React.ReactNode
}

export const LiquidSelect: React.FC<LiquidSelectProps> = ({
  label,
  placeholder,
  options,
  value,
  onChange,
  error,
  prefixIcon,
}) => {
  const selectId = React.useId()
  const errorId = `${selectId}-error`

  return (
    <div className="w-full space-y-1.5">
      <label htmlFor={selectId} className="form-label">
        {label}
      </label>

      <div className="relative group">
        {prefixIcon && (
          <div
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10"
            aria-hidden="true"
          >
            {prefixIcon}
          </div>
        )}

        <select
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'form-control w-full appearance-none text-sm outline-none py-2.5 pr-9 min-h-[48px]',
            prefixIcon ? 'pl-9' : 'pl-3.5',
            !value && 'is-placeholder'
          )}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-[#182333]"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

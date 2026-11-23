import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { AlertCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface LiquidInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: React.ReactNode
  floatingLabel?: boolean
  error?: string
  helperText?: string
  prefixIcon?: React.ReactNode
  suffixIcon?: React.ReactNode
  clearable?: boolean
  onClear?: () => void
}

export const LiquidInput = React.forwardRef<HTMLInputElement, LiquidInputProps>(
  (
    {
      className,
      type = 'text',
      label,
      floatingLabel = false,
      error,
      helperText,
      prefixIcon,
      suffixIcon,
      clearable = false,
      onClear,
      value,
      placeholder,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const inputId = id || generatedId
    const [isFocused, setIsFocused] = React.useState(false)
    const hasValue = value !== undefined && value !== null && String(value).length > 0

    return (
      <div className="w-full space-y-1.5">
        {label && !floatingLabel && (
          <label
            htmlFor={inputId}
            className="form-label"
          >
            {label}
          </label>
        )}

        <div className="relative group">
          {floatingLabel && label && (
            <label
              htmlFor={inputId}
              className={cn(
                'absolute left-3.5 transition-all duration-200 pointer-events-none z-10 select-none',
                isFocused || hasValue
                  ? 'top-1.5 text-[10px] font-semibold tracking-wider uppercase text-[#317CB3]'
                  : 'top-3 text-sm text-slate-500',
                prefixIcon && !isFocused && !hasValue ? 'left-9' : 'left-3.5'
              )}
            >
              {label}
            </label>
          )}

          {prefixIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none transition-colors group-focus-within:text-[#317CB3] z-10">
              {prefixIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            type={type}
            aria-invalid={Boolean(error)}
            value={value}
            disabled={disabled}
            placeholder={floatingLabel && !isFocused ? '' : placeholder}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              props.onBlur?.(e)
            }}
            className={cn(
              'form-control w-full text-sm outline-none',
                      floatingLabel ? 'pt-5 pb-2 px-3.5 min-h-[48px]' : 'py-2.5 px-3.5 min-h-[48px]',
              prefixIcon ? 'pl-9' : '',
              suffixIcon || (clearable && hasValue) ? 'pr-9' : '',
              error && 'border-rose-400 focus:ring-rose-400/20',
              disabled && 'opacity-60 cursor-not-allowed bg-slate-100/50',
              className
            )}
            {...props}
          />

          {clearable && hasValue && !disabled && (
            <button
              type="button"
              onClick={onClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#317CB3] transition-colors cursor-pointer" aria-label="Hapus isi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {suffixIcon && (!clearable || !hasValue) && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-colors group-focus-within:text-[#317CB3]">
              {suffixIcon}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              transition={{ duration: 0.18, ease: PREMIUM_EASING }}
              role="alert" className="flex items-center gap-1.5 text-xs font-medium text-rose-500"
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
)

LiquidInput.displayName = 'LiquidInput'

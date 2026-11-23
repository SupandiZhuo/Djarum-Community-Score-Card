import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface LiquidCheckboxProps {
  id?: string
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: string
  error?: string
  disabled?: boolean
  className?: string
}

export const LiquidCheckbox: React.FC<LiquidCheckboxProps> = ({
  id,
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  label,
  description,
  error,
  disabled = false,
  className,
}) => {
  const generatedId = React.useId()
  const checkboxId = id || generatedId
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked)

  const isChecked = controlledChecked !== undefined ? controlledChecked : internalChecked

  const handleToggle = () => {
    if (disabled) return
    const next = !isChecked
    if (controlledChecked === undefined) {
      setInternalChecked(next)
    }
    onChange?.(next)
  }

  return (
    <div className={cn('space-y-1', className)}>
      <div
        role="checkbox"
        aria-checked={isChecked}
        tabIndex={disabled ? -1 : 0}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            handleToggle()
          }
        }}
        className={cn(
          'flex items-start gap-3 select-none outline-none group cursor-pointer',
          disabled && 'opacity-60 cursor-not-allowed pointer-events-none'
        )}
      >
        <div
          className={cn(
            'relative mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200 shrink-0',
            'backdrop-blur-md border outline-none',
            isChecked
              ? 'bg-[#317CB3] border-[#317CB3] '
              : 'bg-white/70 border-[#7C8DA0] group-hover:border-[#5E738A] ',
            'group-focus-visible:ring-2 group-focus-visible:ring-[#317CB3]/40 group-focus-visible:ring-offset-2',
            error && 'border-rose-400'
          )}
        >
          <AnimatePresence>
            {isChecked && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 25 }}
                className="text-white flex items-center justify-center"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={checkboxId}
                className="text-sm font-medium text-black cursor-pointer"
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-xs text-slate-500 mt-0.5">
                {description}
              </p>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs font-medium text-rose-500 ml-8"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

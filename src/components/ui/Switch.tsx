import * as React from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface LiquidSwitchProps {
  id?: string
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
}

export const LiquidSwitch: React.FC<LiquidSwitchProps> = ({
  id,
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  label,
  description,
  disabled = false,
  className,
  size = 'md',
}) => {
  const generatedId = React.useId()
  const switchId = id || generatedId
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

  const dimensions = {
    sm: { track: 'w-9 h-5', thumb: 'w-3.5 h-3.5', translate: 16 },
    md: { track: 'w-11 h-6', thumb: 'w-4.5 h-4.5', translate: 20 },
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 select-none cursor-pointer group',
        disabled && 'opacity-60 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={handleToggle}
    >
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <label
              htmlFor={switchId}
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

      <div
        role="switch"
        aria-checked={isChecked}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            handleToggle()
          }
        }}
        className={cn(
          'relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors duration-250 outline-none',
          'border backdrop-blur-md',
          dimensions[size].track,
          isChecked
            ? 'bg-[#317CB3] border-[#317CB3] shadow-[0_2px_12px_rgba(49,124,179,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]'
            : 'bg-slate-200/80 border-slate-300/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.1)]',
          'group-focus-visible:ring-2 group-focus-visible:ring-[#317CB3]/40 group-focus-visible:ring-offset-2'
        )}
      >
        <motion.div
          animate={{ x: isChecked ? dimensions[size].translate : 2 }}
          transition={{ duration: 0.18, ease: PREMIUM_EASING }}
          className={cn(
            'rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.9)]',
            dimensions[size].thumb
          )}
        />
      </div>
    </div>
  )
}

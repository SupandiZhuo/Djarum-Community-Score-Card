import * as React from 'react'
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from 'motion/react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface LiquidButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  pressEffect?: boolean
}

// Spring overshoot untuk fase mengembang setelah jari dilepas (iOS-like)
const TAP_SPRING: [number, number, number, number] = [0.34, 1.56, 0.64, 1]

export const LiquidButton = React.forwardRef<HTMLButtonElement, LiquidButtonProps>(
  (
    {
      className,
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      pressEffect = true,
      disabled,
      type = 'button',
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      ...props
    },
    ref
  ) => {
    const [isPressed, setIsPressed] = React.useState(false)
    const lastActivateRef = React.useRef(0)
    const reducedMotion = useReducedMotion()
    const tapFx = pressEffect && !reducedMotion && !disabled && !isLoading

    const baseStyles =
      'relative inline-flex items-center justify-center font-bold rounded-full sm:rounded-2xl select-none outline-none transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus-visible:ring-2 focus-visible:ring-[#317CB3]/40 focus-visible:ring-offset-2'

    const sizeStyles = {
      sm: 'text-xs px-3 py-1.5 min-h-[36px] gap-2',
      md: 'text-[13px] sm:text-sm px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[48px] gap-2',
      lg: 'text-base px-5 sm:px-6 py-3 min-h-[52px] gap-3',
      icon: 'min-h-[44px] min-w-[44px] p-0',
    }

    // Steel Blue palette per R-29: ink dark = secondary, steel blue = primary,
    // neutral outline/ghost. Chip = leading icon inside a bordered rounded square.
    const variantStyles = {
      primary:
        'bg-gradient-to-b from-[#4A94C9] to-[#317CB3] text-white border border-transparent hover:from-[#4189BE] hover:to-[#2B6FA0] active:from-[#366899] active:to-[#1E628F] shadow-[0_1px_2px_rgba(24,35,51,0.12)]',
      secondary:
        'bg-[#182333] text-white border border-transparent hover:bg-[#243B57] active:bg-[#182333] shadow-[0_1px_2px_rgba(24,35,51,0.12)]',
      outline:
        'bg-white/85 text-[#182333] border border-[#7C8DA0] hover:border-[#317CB3] hover:text-[#317CB3] hover:bg-white',
      ghost:
        'bg-transparent text-[#182333] border border-transparent hover:bg-white/70 hover:text-[#317CB3]',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 shadow-sm border border-rose-500',
    }

    const chipStyles = {
      primary: 'border-white/35 bg-white/15 text-white',
      secondary: 'border-white/30 bg-white/10 text-white',
      outline: 'border-[#7C8DA0] bg-[#E8F3FB] text-[#317CB3]',
      ghost: 'border-[#7C8DA0] bg-transparent text-[#317CB3]',
      danger: 'border-white/35 bg-white/15 text-white',
    }

    const chipSize =
      size === 'sm'
        ? 'h-6 w-6 rounded-md'
        : 'h-7 w-7 rounded-lg'

    // Pointer events mencakup touch dan mouse sekaligus
    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(e)
      if (pressEffect && !disabled && !isLoading) setIsPressed(true)
    }
    const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerUp?.(e)
      setIsPressed(false)
    }
    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e)
      setIsPressed(false)
    }
    const handlePointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerCancel?.(e)
      setIsPressed(false)
    }

    // Debounce 400ms mencegah double-tap memicu navigasi ganda
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!pressEffect) {
        onClick?.(e)
        return
      }

      const now = performance.now()

      if (now - lastActivateRef.current < 400) return

      lastActivateRef.current = now
      onClick?.(e)
    }

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        initial={false}
        animate={
          tapFx
            ? isPressed
              ? { scale: 0.93 }
              : { scale: [0.93, 1.04, 1] }
            : undefined
        }
        transition={
          tapFx
            ? isPressed
              ? { duration: 0.1, ease: 'easeOut' }
              : {
                  duration: 0.32,
                  times: [0, 0.42, 1],
                  ease: [TAP_SPRING, 'easeOut'],
                }
            : { duration: 0.15, ease: PREMIUM_EASING }
        }
        whileTap={pressEffect || reducedMotion ? undefined : { scale: 0.985 }}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
        {...props}
      >
        {isLoading ? (
          <span
            className={cn(
              'inline-flex shrink-0 items-center justify-center border',
              chipSize,
              chipStyles[variant]
            )}
          >
            <Loader2 className="w-4 h-4 animate-spin" />
          </span>
        ) : (
          leftIcon && (
            <span
              className={cn(
                'inline-flex shrink-0 items-center justify-center border',
                chipSize,
                chipStyles[variant]
              )}
            >
              {leftIcon}
            </span>
          )
        )}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    )
  }
)

LiquidButton.displayName = 'LiquidButton'

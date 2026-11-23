import * as React from 'react'
import { motion } from 'motion/react'
import { Check, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface StepItem {
  id: string | number
  title: string
  subtitle?: string
}

export interface LiquidProgressStepperProps {
  steps: StepItem[]
  currentStep: number
  unlockedSteps?: boolean[]
  onStepClick?: (stepIndex: number) => void
  className?: string
}

export const LiquidProgressStepper: React.FC<LiquidProgressStepperProps> = ({
  steps,
  currentStep,
  unlockedSteps,
  onStepClick,
  className,
}) => (
  <nav className={cn('scorecard-steps', className)} aria-label="Tahapan pengisian scorecard">
    <ol className="scorecard-step-list">
      {steps.map((step, index) => {
        const unlocked = unlockedSteps?.[index] ?? index <= currentStep
        const completed = index < currentStep
        const active = index === currentStep
        const locked = !unlocked
        const clickable = Boolean(onStepClick) && unlocked

        return (
          <li
            key={step.id}
            className={cn(
              'scorecard-step-item relative',
              active && 'is-active',
              completed && 'is-completed',
              locked && 'is-locked'
            )}
          >
            <button
              type="button"
              disabled={!clickable}
              aria-disabled={!clickable || undefined}
              aria-current={active ? 'step' : undefined}
              onClick={() => onStepClick?.(index)}
              className="scorecard-step-button"
            >
              <span className="scorecard-step-number" aria-hidden="true">
                {locked ? (
                  <Lock size={12} strokeWidth={2.5} />
                ) : completed ? (
                  <Check size={16} strokeWidth={2.5} />
                ) : (
                  String(index + 1).padStart(2, '0')
                )}
              </span>
              <span className="scorecard-step-info">
                <span className="scorecard-step-title">{step.title}</span>
                <span className="scorecard-step-caption">
                  {step.subtitle ?? `Section ${index + 1}`}
                </span>
              </span>
            </button>

            {active && (
              <motion.span
                layoutId="step-active-indicator"
                className="absolute inset-x-4 bottom-0 h-[2.5px] bg-[#317CB3] rounded-t-full pointer-events-none"
                transition={{ duration: 0.28, ease: PREMIUM_EASING }}
              />
            )}
          </li>
        )
      })}
    </ol>
  </nav>
)

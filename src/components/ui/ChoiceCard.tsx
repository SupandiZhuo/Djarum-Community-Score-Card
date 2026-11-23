import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface ChoiceCardItem {
  id: string
  title: string
  description?: string
  badge?: React.ReactNode | string
  icon?: React.ReactNode
  disabled?: boolean
}

interface ChoiceCardSharedProps {
  label?: React.ReactNode
  items: ChoiceCardItem[]
  columns?: 1 | 2 | 3 | 4
  error?: string
  className?: string
}

export type LiquidChoiceCardGroupProps = ChoiceCardSharedProps & (
  | { multiple: true; value?: string[]; onChange?: (value: string[]) => void }
  | { multiple?: false; value?: string; onChange?: (value: string) => void }
)

export const LiquidChoiceCardGroup: React.FC<LiquidChoiceCardGroupProps> = ({
  label,
  items,
  value,
  onChange,
  multiple = false,
  columns = 2,
  error,
  className,
}) => {
  const groupId = React.useId()

  const isSelected = (id: string) =>
    multiple && Array.isArray(value) ? value.includes(id) : value === id

  const select = (id: string) => {
    if (multiple) {
      const old = Array.isArray(value) ? value : []
      const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
      ;(onChange as ((val: string[]) => void) | undefined)?.(next)
    } else {
      ;(onChange as ((val: string) => void) | undefined)?.(id)
    }
  }

  const colStyles = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }

  return (
    <div className={cn('w-full space-y-2', className)}>
      {label && (
        <div id={groupId} className="form-label">
          {label}
        </div>
      )}
      <div
        role={multiple ? 'group' : 'radiogroup'}
        aria-labelledby={label ? groupId : undefined}
        className={cn('grid gap-3.5', colStyles[columns])}
      >
        {items.map((item) => {
          const selected = isSelected(item.id)
          return (
            <button
              key={item.id}
              type="button"
              role={multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              disabled={item.disabled}
              onClick={() => select(item.id)}
              className={cn(
                'choice-option group',
                selected && 'is-selected'
              )}
            >
              <span className="choice-selector" aria-hidden="true">
                <AnimatePresence mode="wait">
                  {selected && (
                    <motion.span
                      key={multiple ? 'check' : 'dot'}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.16, ease: PREMIUM_EASING }}
                      className="flex items-center justify-center"
                    >
                      {multiple ? (
                        <Check size={12} strokeWidth={3} />
                      ) : (
                        <span className="choice-dot" />
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              {item.icon && (
                <div className="choice-icon-badge shrink-0" aria-hidden="true">
                  {item.icon}
                </div>
              )}

              <span className="min-w-0 flex-1 text-left">
                <span className="choice-title">
                  {item.title}
                </span>
                {item.description && (
                  <span className="choice-description">{item.description}</span>
                )}
                {item.badge && (
                  <span className="block mt-2">
                    {typeof item.badge === 'string' ? (
                      <span className="choice-caption">{item.badge}</span>
                    ) : (
                      item.badge
                    )}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.16, ease: PREMIUM_EASING }}
            className="flex items-center gap-1.5 text-xs font-medium text-rose-500"
            role="alert"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

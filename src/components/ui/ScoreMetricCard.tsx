import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronDown, Info, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface RubricLevel {
  level: number
  label: string
  description: string
}

export interface ScoreMetricCardProps {
  id: string
  number: number
  title: string
  weight: number
  description: string
  rubrics: RubricLevel[]
  allowNA?: boolean
  value: number | 'NA'
  onChange: (value: number | 'NA') => void
  evidence: string
  onEvidenceChange: (evidence: string) => void
  evidencePlaceholder?: string
  showEvidence?: boolean
  className?: string
}

const ScoreMetricCardBase: React.FC<ScoreMetricCardProps> = ({
  id,
  number,
  title,
  weight,
  description,
  rubrics,
  allowNA = false,
  value,
  onChange,
  evidence,
  onEvidenceChange,
  evidencePlaceholder = 'Contoh: bukti atau observasi nyata di lapangan...',
  showEvidence = false,
  className,
}) => {
  const [showRubricTable, setShowRubricTable] = React.useState(false)

  const selectedRubric = rubrics.find((r) => r.level === value)

  return (
    <div
      className={cn(
        'metric-card relative rounded-xl p-5 transition-colors duration-200 border',
        className
      )}
    >
      {/* Metric Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-md bg-[#EAF3FB] text-[#317CB3] font-bold text-xs flex items-center justify-center shrink-0">
            {number}
          </span>

          <h4 className="text-sm font-bold text-[#182333]">
            {title}
          </h4>
        </div>

        <span className="inline-flex items-center text-xs font-semibold text-[#317CB3] shrink-0">
          Bobot {weight}%
        </span>
      </div>

      {/* Metric Description */}
      <p className="text-xs text-[#526176] mb-4 pl-8 leading-relaxed">
        {description}
      </p>

      {/* Score Pill Selector */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>Pilih skor penilaian (1–5)</span>

          <button
            type="button"
            onClick={() => setShowRubricTable((prev) => !prev)}
            className="flex items-center gap-1 text-[11px] font-medium text-[#317CB3] hover:underline cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />

            <span>
              {showRubricTable
                ? 'Sembunyikan Panduan'
                : 'Lihat Panduan Rubrik'}
            </span>

            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 transition-transform duration-200',
                showRubricTable && 'rotate-180'
              )}
            />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((score) => {
            const isSelected = value === score

            return (
              <motion.button
                key={score}
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.12, ease: PREMIUM_EASING }}
                onClick={() => onChange(score)}
                aria-pressed={isSelected}
                aria-label={`Skor ${score} dari 5`}
                className={cn(
                  'score-option min-h-[44px] min-w-[44px] px-3.5 font-semibold text-sm transition-colors duration-150 cursor-pointer outline-none select-none',
                  isSelected ? 'is-selected' : ''
                )}
              >
                {score}
              </motion.button>
            )
          })}

          {allowNA && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.12, ease: PREMIUM_EASING }}
              onClick={() => onChange('NA')}
              aria-pressed={value === 'NA'}
              className={cn(
                'score-option min-h-[44px] px-4 font-semibold text-xs transition-colors duration-150 cursor-pointer outline-none select-none',
                value === 'NA' ? 'is-selected' : ''
              )}
            >
              N/A
            </motion.button>
          )}
        </div>
      </div>

      {/* Selected Rubric Meaning Box */}
      <div className="p-3 rounded-xl bg-[#317CB3]/[0.07] border border-[#317CB3]/20 mb-4 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#317CB3] shrink-0 mt-0.5" />

        <div className="text-xs">
          <span className="font-bold text-[#317CB3]">
            {value === 'NA' ? 'N/A' : `Skor ${value}`}:
          </span>{' '}

          <span className="text-slate-700">
            {value === 'NA'
              ? 'Belum ada kesempatan atau bukti yang cukup untuk menilai indikator ini.'
              : selectedRubric?.description ||
                'Pilih skor untuk melihat rubrik deskriptif.'}
          </span>
        </div>
      </div>

      {/* Collapsible Rubric Guide */}
      <AnimatePresence>
        {showRubricTable && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: PREMIUM_EASING }}
            className="overflow-hidden mb-4 border border-slate-200/80 rounded-xl bg-slate-50/70 p-3 space-y-2 text-xs"
          >
            <div className="text-xs font-bold text-[#317CB3] uppercase tracking-wider">
              Rubrik Lengkap Indikator
            </div>

            {rubrics.map((r) => (
              <div
                key={r.level}
                className={cn(
                  'grid grid-cols-[80px_1fr] gap-2 p-1.5 rounded-lg transition-colors',
                  value === r.level
                    ? 'bg-white font-semibold shadow-xs'
                    : ''
                )}
              >
                <span className="text-slate-600">
                  {r.level} · {r.label}
                </span>

                <span className="text-[#182333]">
                  {r.description}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Evidence Input - Optional Display */}
      {showEvidence && (
        <div className="space-y-1">
          <label htmlFor={`${id}-evidence`} className="form-label">
            Catatan Bukti / Observasi Nyata
          </label>

          <input
            id={`${id}-evidence`}
            type="text"
            value={evidence}
            onChange={(e) => onEvidenceChange(e.target.value)}
            placeholder={evidencePlaceholder}
            className="form-control w-full text-sm px-3.5 py-2.5 min-h-[44px]"
          />
        </div>
      )}
    </div>
  )
}

export const ScoreMetricCard = React.memo(ScoreMetricCardBase)
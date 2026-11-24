import * as React from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { PREMIUM_EASING } from '@/lib/motion'

export interface ScoreChartItem {
  id: string
  name: string
  weight: number
  value: number | 'NA'
}

export interface ScoreChartCardProps {
  title: string
  subtitle?: string
  items: ScoreChartItem[]
  totalScore: number | null
  maxPoints?: number
  className?: string
}

const GAUGE_RADIUS = 62
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS

const scoreCategory = (score: number | null) => {
  if (score === null) return 'Belum Dinilai'
  if (score >= 80) return 'Sangat Baik'
  if (score >= 60) return 'Baik'
  if (score >= 40) return 'Cukup'
  return 'Perlu Peningkatan'
}

const ScoreChartCardBase: React.FC<ScoreChartCardProps> = ({
  title,
  subtitle,
  items,
  totalScore,
  className,
}) => {
  const gradientId = React.useId().replace(/:/g, '')

  const fill = totalScore === null
    ? 0
    : Math.min(100, Math.max(0, totalScore)) / 100

  const dash = GAUGE_CIRCUMFERENCE * fill
  const hasScore = totalScore !== null
  const category = scoreCategory(totalScore)

  return (
    <div className={cn('chart-card p-5 sm:p-7', className)}>
      <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-9">

        {/* RADIAL GAUGE */}
        <div className="flex shrink-0 flex-col items-center">
          <div className="relative">
            <svg
              width="164"
              height="164"
              viewBox="0 0 164 164"
              role="img"
              aria-label={
                hasScore
                  ? `Total skor ${totalScore.toFixed(1)} dari 100`
                  : 'Total skor belum tersedia'
              }
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#4A94C9" />
                  <stop offset="100%" stopColor="#1E628F" />
                </linearGradient>
              </defs>

              <circle
                cx="82"
                cy="82"
                r={GAUGE_RADIUS}
                fill="none"
                stroke="#E2E9F2"
                strokeWidth="13"
              />

              <motion.circle
                cx="82"
                cy="82"
                r={GAUGE_RADIUS}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth="13"
                strokeLinecap="round"
                transform="rotate(-90 82 82)"
                initial={false}
                animate={{ strokeDasharray: `${dash} ${GAUGE_CIRCUMFERENCE}` }}
                transition={{ duration: 0.6, ease: PREMIUM_EASING }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[32px] leading-none font-extrabold text-[#182333] tabular-nums">
                {hasScore ? totalScore.toFixed(1) : '-'}
              </span>
              <span className="mt-1.5 text-xs text-[#8C9CAE]">
                dari 100 pt
              </span>
            </div>
          </div>

          {/* CATEGORY BADGE */}
          <span
            className={cn(
              'mt-4 inline-flex items-center rounded-full px-4 py-1.5 text-xs font-bold',
              hasScore
                ? 'bg-[#E8F3FB] text-[#1E628F] shadow-[0_6px_14px_rgba(49,124,179,0.25)]'
                : 'bg-[#EEF2F6] text-[#8C9CAE]'
            )}
          >
            {category}
          </span>
        </div>

        {/* SCORE ROWS */}
        <div className="w-full min-w-0 flex-1">
          <div>
            <h4 className="text-base sm:text-lg font-bold text-[#182333]">
              {title}
            </h4>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#526176] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <div className="mt-5 space-y-4">
            {items.map((item) => {
              const isNA = item.value === 'NA'
              const numValue = isNA ? 0 : Number(item.value)
              const earned = isNA ? 0 : (numValue / 5) * item.weight
              const pct = isNA ? 0 : (numValue / 5) * 100

              return (
                <div key={item.id}>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-sm font-bold text-[#182333] truncate">
                        {item.name}
                      </span>

                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#EEF2F6] px-2.5 py-0.5 text-xs font-semibold text-[#526176]">
                        Bobot {item.weight}%
                      </span>
                    </div>

                    <span className="shrink-0 text-sm font-bold text-[#182333] tabular-nums">
                      {isNA
                        ? 'N/A'
                        : `${earned.toFixed(1)} / ${item.weight} pt`}
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-[#E8EDF1] overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.5, ease: PREMIUM_EASING }}
                      className="h-full rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, #4A94C9 0%, #1E628F 100%)',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}

export const ScoreChartCard = React.memo(ScoreChartCardBase)

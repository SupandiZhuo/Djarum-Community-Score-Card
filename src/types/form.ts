import { z } from 'zod'

export const visitFormSchema = z.object({
  // Section 1: Info Kunjungan & Bonding
  visitDate: z.string().min(1, 'Tanggal kunjungan wajib diisi'),
  pic: z.string().min(2, 'Nama PIC Armada wajib diisi (minimal 2 karakter)'),
  community: z.string().min(2, 'Nama komunitas wajib diisi (minimal 2 karakter)'),
  location: z.string().min(3, 'Lokasi kunjungan wajib diisi (minimal 3 karakter)'),
  communityCloseness: z.string().min(1, 'Kategori kedekatan komunitas wajib dipilih'),
  purpose: z.enum(['bonding', 'program']),

  // Bonding metrics
  bondScore1: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  bondEvidence1: z.string().optional().default(''),
  bondScore2: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  bondEvidence2: z.string().optional().default(''),
  bondNote: z
    .string()
    .min(2, 'Catatan umum kunjungan wajib diisi minimal 2 karakter.')
    .max(300, 'Catatan umum kunjungan maksimal 300 karakter.')
    .optional()
    .default(''),

  // Section 2: Relationship Evaluation metrics (conditional)
  dcsScore3: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  dcsEvidence3: z.string().optional().default(''),
  dcsScore4: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  dcsEvidence4: z.string().optional().default(''),
  dcsScore2: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  dcsEvidence2: z.string().optional().default(''),
  dcsScore1: z.union([z.number().min(1).max(5), z.literal('NA')]).default(3),
  dcsEvidence1: z.string().optional().default(''),
  dcsNote: z.string().optional().default(''),
  dcsAction: z.string().optional().default(''),
})

export type VisitFormData = z.infer<typeof visitFormSchema>

export interface ScoreCalculationResult {
  score: number | null
  coverage: number
  count: number
}

export function calculateWeightedScore(
  scores: (number | 'NA')[],
  weights: number[]
): ScoreCalculationResult {
  let earned = 0
  let eligible = 0
  let count = 0

  scores.forEach((val, i) => {
    if (val !== 'NA') {
      earned += (Number(val) / 5) * weights[i]
      eligible += weights[i]
      count++
    }
  })

  return {
    score: eligible > 0 ? (earned / eligible) * 100 : null,
    coverage: eligible,
    count,
  }
}

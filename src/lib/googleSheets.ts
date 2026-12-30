import { getCommunityDirectory } from '@/lib/communities'
import { cleanName, normalizePic } from '@/lib/names'
import { GOOGLE_SCRIPT_URL } from '@/lib/scriptUrl'
import type { VisitFormData } from '@/types/form'

function calculateScore(
  scores: (number | 'NA')[],
  weights: number[]
): number | null {
  let totalScore = 0
  let totalWeight = 0

  scores.forEach((score, index) => {
    if (
      score !== 'NA' &&
      typeof score === 'number' &&
      score >= 1 &&
      score <= 5
    ) {
      totalScore += score * weights[index]
      totalWeight += weights[index]
    }
  })

  if (totalWeight === 0) return null

  return Number((totalScore / totalWeight).toFixed(2))
}

function weightedScore(
  score: number | 'NA',
  weight: number
): number | null {
  if (score === 'NA') return null

  return Number(((score * weight) / 100).toFixed(2))
}

export function generateVisitId(formData: VisitFormData): string {
  const sanitize = (text: string) =>
    (text || '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '')

  const pic = sanitize(normalizePic(formData.pic)) || 'PIC'
  const date = sanitize(formData.visitDate) || 'DATE'
  const community = sanitize(getCommunityDirectory().normalize(formData.community)) || 'KOMUNITAS'
  const location = sanitize(cleanName(formData.location)) || 'LOKASI'

  return `${pic}-${date}-${community}-${location}`
}

export function createVisitJSON(formData: VisitFormData) {
  const bondingScores = [
    formData.bondScore1,
    formData.bondScore2
  ] as (number | 'NA')[]

  const bondingWeights = [60, 40]

  const isProgram = formData.purpose === 'program'

  const dcsScores = [
    formData.dcsScore3,
    formData.dcsScore4,
    formData.dcsScore2,
    formData.dcsScore1
  ] as (number | 'NA')[]

  const dcsWeights = [20, 15, 30, 35]

  return {
    visit_id: generateVisitId(formData),

    visit_date: formData.visitDate,
    pic_armada: normalizePic(formData.pic),
    community: getCommunityDirectory().normalize(formData.community),
    visit_location: cleanName(formData.location),
    community_closeness: Number(formData.communityCloseness),
    activity_purpose: formData.purpose,

    bonding: {
      total_score: calculateScore(
        bondingScores,
        bondingWeights
      ),

      general_note: formData.bondNote,

      metrics: [
        {
          name: 'Two-Way Communication',
          score: formData.bondScore1,
          weight: 60,
          weighted_score: weightedScore(
            formData.bondScore1,
            60
          ),
          evidence: formData.bondEvidence1
        },
        {
          name: 'Interaction Intensity',
          score: formData.bondScore2,
          weight: 40,
          weighted_score: weightedScore(
            formData.bondScore2,
            40
          ),
          evidence: formData.bondEvidence2
        }
      ]
    },

    dcs: isProgram
      ? {
          total_score: calculateScore(
            dcsScores,
            dcsWeights
          ),

          general_note: formData.dcsNote,
          action_plan: formData.dcsAction,

          metrics: [
            {
              name: 'Satisfaction',
              score: formData.dcsScore3,
              weight: 20,
              weighted_score: weightedScore(
                formData.dcsScore3,
                20
              ),
              evidence: formData.dcsEvidence3
            },
            {
              name: 'Trust',
              score: formData.dcsScore4,
              weight: 15,
              weighted_score: weightedScore(
                formData.dcsScore4,
                15
              ),
              evidence: formData.dcsEvidence4
            },
            {
              name: 'Collaboration & Participation',
              score: formData.dcsScore2,
              weight: 30,
              weighted_score: weightedScore(
                formData.dcsScore2,
                30
              ),
              evidence: formData.dcsEvidence2
            },
            {
              name: 'Commitment',
              score: formData.dcsScore1,
              weight: 35,
              weighted_score: weightedScore(
                formData.dcsScore1,
                35
              ),
              evidence: formData.dcsEvidence1
            }
          ]
        }
      : null
  }
}

export async function submitToGoogleSheets(
  formData: VisitFormData
) {
  const payload = createVisitJSON(formData)

  const response = await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error('Gagal menghubungi Google Sheets.')
  }

  return await response.json()
}
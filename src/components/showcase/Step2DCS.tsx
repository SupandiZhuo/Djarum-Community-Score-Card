import * as React from 'react'
import { ArrowLeft, ArrowRight, ClipboardCheck, HelpCircle } from 'lucide-react'
import { LiquidTextarea } from '@/components/ui/Textarea'
import { LiquidButton } from '@/components/ui/Button'
import { ScoreMetricCard } from '@/components/ui/ScoreMetricCard'
import { ScoreChartCard } from '@/components/ui/ScoreChartCard'
import { DCS_RUBRICS } from '@/data/rubrics'
import { calculateWeightedScore, type VisitFormData } from '@/types/form'

interface Step2DCSProps {
  formData: VisitFormData
  updateFormData: (fields: Partial<VisitFormData>) => void
  onPrev: () => void
  onNext: () => void
}

const isScoreSet = (score: number | 'NA') =>
  score === 'NA' || (typeof score === 'number' && score >= 1 && score <= 5)

export const Step2DCS: React.FC<Step2DCSProps> = ({
  formData,
  updateFormData,
  onPrev,
  onNext,
}) => {
  const [scoreErrors, setScoreErrors] = React.useState<Record<string, string>>({})
  const [noteError, setNoteError] = React.useState('')

  // PERHITUNGAN SKOR DCS
  const dcsCalculation = React.useMemo(() => {
    return calculateWeightedScore(
      [
        formData.dcsScore3,
        formData.dcsScore4,
        formData.dcsScore2,
        formData.dcsScore1,
      ],
      [20, 15, 30, 35]
    )
  }, [
    formData.dcsScore3,
    formData.dcsScore4,
    formData.dcsScore2,
    formData.dcsScore1,
  ])

  // AUTO SLIDE KE INDIKATOR BERIKUTNYA begitu satu skor selesai diisi.
  // Hanya terpicu saat transisi kosong -> terisi, agar revisi skor tidak menggulir paksa.
  const wasSetRef = React.useRef({
    dcsScore3: isScoreSet(formData.dcsScore3),
    dcsScore4: isScoreSet(formData.dcsScore4),
    dcsScore2: isScoreSet(formData.dcsScore2),
    dcsScore1: isScoreSet(formData.dcsScore1),
  })

  const scrollToMetric = React.useCallback((fieldId: string) => {
    setTimeout(() => {
      document.getElementById(fieldId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }, 400)
  }, [])

  const handleScoreSelected = React.useCallback((
    key: keyof typeof wasSetRef.current,
    nextElementId: string | null
  ) => {
    const wasSet = wasSetRef.current[key]

    wasSetRef.current[key] = true

    if (!wasSet && nextElementId) {
      scrollToMetric(nextElementId)
    }
  }, [scrollToMetric])

  // Handler stabil per kartu metrik: ScoreMetricCard di-memo, jadi mengetik di
  // satu bukti tidak me-render ulang kartu lain dan gauge-nya.
  const metricHandlers = React.useMemo(() => ({
    dcsScore3: {
      onChange: (val: number | 'NA') => {
        updateFormData({ dcsScore3: val })
        handleScoreSelected('dcsScore3', 'metric-dcs4')

        setScoreErrors((prev) => ({
          ...prev,
          dcsScore3: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ dcsEvidence3: val }),
    },
    dcsScore4: {
      onChange: (val: number | 'NA') => {
        updateFormData({ dcsScore4: val })
        handleScoreSelected('dcsScore4', 'metric-dcs2')

        setScoreErrors((prev) => ({
          ...prev,
          dcsScore4: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ dcsEvidence4: val }),
    },
    dcsScore2: {
      onChange: (val: number | 'NA') => {
        updateFormData({ dcsScore2: val })
        handleScoreSelected('dcsScore2', 'metric-dcs1')

        setScoreErrors((prev) => ({
          ...prev,
          dcsScore2: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ dcsEvidence2: val }),
    },
    dcsScore1: {
      onChange: (val: number | 'NA') => {
        updateFormData({ dcsScore1: val })
        handleScoreSelected('dcsScore1', 'footer-step2')

        setScoreErrors((prev) => ({
          ...prev,
          dcsScore1: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ dcsEvidence1: val }),
    },
  }), [updateFormData, handleScoreSelected])

  // DATA VISUALISASI SKOR
  const chartItems = React.useMemo(() => [
    {
      id: 'dcs3',
      name: '1. Satisfaction',
      weight: 20,
      value: formData.dcsScore3,
    },
    {
      id: 'dcs4',
      name: '2. Trust',
      weight: 15,
      value: formData.dcsScore4,
    },
    {
      id: 'dcs2',
      name: '3. Collaboration & Participation',
      weight: 30,
      value: formData.dcsScore2,
    },
    {
      id: 'dcs1',
      name: '4. Commitment',
      weight: 35,
      value: formData.dcsScore1,
    },
  ], [formData.dcsScore3, formData.dcsScore4, formData.dcsScore2, formData.dcsScore1])

  // AUTO SCROLL KE INDIKATOR YANG BELUM DINILAI
  const focusInvalidField = (fieldId: string) => {
    requestAnimationFrame(() => {
      const wrapper = document.getElementById(fieldId)

      if (!wrapper) return

      wrapper.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })

      const input = wrapper.querySelector(
        'button.score-option, input, textarea, button'
      ) as HTMLElement | null

      if (input) {
        setTimeout(() => input.focus(), 400)
      }
    })
  }

  // VALIDASI SKOR
  const handleNext = () => {
    const newErrors: Record<string, string> = {}

    const validScore = (score: number | 'NA') => {
      return (
        score === 'NA' ||
        (typeof score === 'number' && score >= 1 && score <= 5)
      )
    }

    const indicators = [
      {
        key: 'dcsScore3',
        value: formData.dcsScore3,
        message: 'Silakan pilih skor Satisfaction.',
        elementId: 'metric-dcs3',
      },
      {
        key: 'dcsScore4',
        value: formData.dcsScore4,
        message: 'Silakan pilih skor Trust.',
        elementId: 'metric-dcs4',
      },
      {
        key: 'dcsScore2',
        value: formData.dcsScore2,
        message: 'Silakan pilih skor Collaboration & Participation.',
        elementId: 'metric-dcs2',
      },
      {
        key: 'dcsScore1',
        value: formData.dcsScore1,
        message: 'Silakan pilih skor Commitment.',
        elementId: 'metric-dcs1',
      },
    ]

    indicators.forEach((indicator) => {
      if (!validScore(indicator.value)) {
        newErrors[indicator.key] = indicator.message
      }
    })

    setScoreErrors(newErrors)

    // JIKA ADA SKOR YANG BELUM DIPILIH
    if (Object.keys(newErrors).length > 0) {
      const firstInvalid = indicators.find(
        (indicator) => newErrors[indicator.key]
      )

      if (firstInvalid) {
        focusInvalidField(firstInvalid.elementId)
      }

      return
    }

    // VALIDASI CATATAN UMUM KUNJUNGAN (WAJIB)
    if (formData.dcsNote.trim().length < 2) {
      setNoteError('Catatan umum kunjungan wajib diisi minimal 2 karakter.')
      focusInvalidField('field-dcsNote')
      return
    }

    setNoteError('')

    // SEMUA VALID, LANJUT KE RINGKASAN: jeda singkat agar animasi tap selesai dulu
    window.setTimeout(() => onNext(), 240)
  }

  return (
    <div className="form-step-content space-y-7">

      {/* HEADER */}
      <div>
        <div className="section-kicker mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#317CB3] bg-[#E8F3FB] border border-[#317CB3]/20 px-3 py-1 rounded-lg">
          <ClipboardCheck className="w-3.5 h-3.5 text-[#317CB3]" aria-hidden="true" />
          <span>Bagian 2 dari 3 · Evaluasi Program Komunitas</span>
        </div>

        <h2 className="section-heading">
          Relationship Evaluation
        </h2>

        <p className="section-description mt-1.5">
          Kunjungan membahas program dievaluasi dengan 4 pilar kunci:
          Satisfaction (20%), Trust (15%), Collaboration (30%),
          dan Commitment (35%).
        </p>
      </div>

      {/* INFO N/A */}
      <div className="p-4 rounded-xl bg-[#317CB3]/[0.06] border border-[#317CB3]/20 flex items-start gap-3">
        <HelpCircle className="w-4 h-4 text-[#317CB3] shrink-0 mt-0.5" />

        <div className="text-xs text-slate-700 leading-relaxed">
          <strong className="text-[#317CB3]">
            Aturan Penilaian N/A:
          </strong>{' '}
          Gunakan opsi <strong>N/A</strong> jika belum ada fakta relevan
          untuk pilar tertentu. Bobot indikator N/A otomatis dikeluarkan
          dari pembagi, dan total skor dihitung secara proporsional
          dari bobot indikator yang dinilai.
        </div>
      </div>

      {/* 4 DCS PILLARS */}
      <div className="space-y-4">

        {/* SATISFACTION */}
        <div id="metric-dcs3">
          <ScoreMetricCard
            id="dcs3"
            number={1}
            title="Satisfaction"
            weight={20}
            description="Kepuasan komunitas terhadap proses komunikasi, transparansi, dan kerja sama program yang sedang dibahas."
            rubrics={DCS_RUBRICS.dcsScore3}
            allowNA
            value={formData.dcsScore3}
            onChange={metricHandlers.dcsScore3.onChange}
            evidence={formData.dcsEvidence3}
            onEvidenceChange={metricHandlers.dcsScore3.onEvidenceChange}
            showEvidence={false}
          />

          {scoreErrors.dcsScore3 && (
            <p role="alert" className="text-xs text-red-500 mt-2">
              {scoreErrors.dcsScore3}
            </p>
          )}
        </div>

        {/* TRUST */}
        <div id="metric-dcs4">
          <ScoreMetricCard
            id="dcs4"
            number={2}
            title="Trust"
            weight={15}
            description="Kepercayaan komunitas terhadap tim BTL dan komitmen PT Djarum dalam komunikasi maupun eksekusi program."
            rubrics={DCS_RUBRICS.dcsScore4}
            allowNA
            value={formData.dcsScore4}
            onChange={metricHandlers.dcsScore4.onChange}
            evidence={formData.dcsEvidence4}
            onEvidenceChange={metricHandlers.dcsScore4.onEvidenceChange}
            showEvidence={false}
          />

          {scoreErrors.dcsScore4 && (
            <p role="alert" className="text-xs text-red-500 mt-2">
              {scoreErrors.dcsScore4}
            </p>
          )}
        </div>

        {/* COLLABORATION & PARTICIPATION */}
        <div id="metric-dcs2">
          <ScoreMetricCard
            id="dcs2"
            number={3}
            title="Collaboration & Participation"
            weight={30}
            description="Tingkat keterlibatan aktif, inisiatif, dan kontribusi komunitas dalam perancangan atau pelaksanaan program bersama."
            rubrics={DCS_RUBRICS.dcsScore2}
            allowNA
            value={formData.dcsScore2}
            onChange={metricHandlers.dcsScore2.onChange}
            evidence={formData.dcsEvidence2}
            onEvidenceChange={metricHandlers.dcsScore2.onEvidenceChange}
            showEvidence={false}
          />

          {scoreErrors.dcsScore2 && (
            <p role="alert" className="text-xs text-red-500 mt-2">
              {scoreErrors.dcsScore2}
            </p>
          )}
        </div>

        {/* COMMITMENT */}
        <div id="metric-dcs1">
          <ScoreMetricCard
            id="dcs1"
            number={4}
            title="Commitment"
            weight={35}
            description="Kesediaan nyata dan ketegasan komitmen komunitas untuk menjalankan kesepakatan serta melanjutkan kerja sama."
            rubrics={DCS_RUBRICS.dcsScore1}
            allowNA
            value={formData.dcsScore1}
            onChange={metricHandlers.dcsScore1.onChange}
            evidence={formData.dcsEvidence1}
            onEvidenceChange={metricHandlers.dcsScore1.onEvidenceChange}
            showEvidence={false}
          />

          {scoreErrors.dcsScore1 && (
            <p role="alert" className="text-xs text-red-500 mt-2">
              {scoreErrors.dcsScore1}
            </p>
          )}
        </div>

      </div>

      {/* REAL-TIME DCS KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">

        <div className="kpi-box kpi-highlight">
          <span className="block text-xs font-semibold text-[#246794]">
            Total Relationship Evaluation Score
          </span>

          <div className="text-2xl font-bold text-[#317CB3] mt-1 tabular-nums">
            {dcsCalculation.score?.toFixed(1) ?? '-'}{' '}
            <span className="text-xs font-normal text-slate-500">
              / 100
            </span>
          </div>

          <p className="text-xs text-slate-600 mt-1">
            Normalisasi bobot otomatis
          </p>
        </div>

        <div className="kpi-box">
          <span className="block text-xs font-semibold text-slate-600">
            Cakupan Bobot Dinilai
          </span>

          <div className="text-2xl font-bold text-[#182333] mt-1 tabular-nums">
            {dcsCalculation.coverage}%
          </div>

          <p className="text-xs text-[#526176] mt-1">
            {dcsCalculation.coverage === 100
              ? 'Lengkap 100% indikator dinilai'
              : `${100 - dcsCalculation.coverage}% bobot dialihkan (N/A)`}
          </p>
        </div>

        <div className="kpi-box">
          <span className="block text-xs font-semibold text-[#526176]">
            Indikator Terisi
          </span>

          <div className="text-2xl font-bold text-[#182333] mt-1 tabular-nums">
            {dcsCalculation.count} / 4
          </div>

          <p className="text-xs text-[#526176] mt-1">
            Indikator aktif berskor 1–5
          </p>
        </div>

      </div>

      {/* VISUAL CHART */}
      <ScoreChartCard
        title="Visualisasi Relationship Evaluation"
        subtitle="Analisis perolehan poin 4 pilar program komunitas PT Djarum"
        items={chartItems}
        totalScore={dcsCalculation.score}
      />

      {/* ACTION PLAN */}
      <LiquidTextarea
        label="Catatan Hasil Pembahasan & Rencana Tindak Lanjut"
        placeholder="Contoh: kesepakatan, jadwal pertemuan berikutnya, dan PIC teknis..."
        value={formData.dcsAction}
        onChange={(e) => updateFormData({ dcsAction: e.target.value })}
        maxLength={500}
        showCharCount
      />

      {/* CATATAN UMUM KUNJUNGAN - WAJIB */}
      <div id="field-dcsNote">
        <LiquidTextarea
          label="Catatan Umum Kunjungan (WAJIB)"
          placeholder="Contoh: diskusi program berjalan lancar, komunitas antusias..."
          value={formData.dcsNote}
          onChange={(e) => {
            updateFormData({ dcsNote: e.target.value })

            if (e.target.value.trim().length >= 2) {
              setNoteError('')
            }
          }}
          maxLength={300}
          showCharCount
        />

        {noteError && (
          <p role="alert" className="text-xs text-red-500 mt-1.5">
            {noteError}
          </p>
        )}
      </div>

      {/* NAVIGATION FOOTER */}
      <div
        id="footer-step2"
        className="flex flex-col-reverse gap-3 pt-4 border-t border-slate-200/70 sm:flex-row sm:items-center sm:justify-between"
      >

        <LiquidButton
          variant="secondary"
          onClick={onPrev}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Kembali ke Bonding
        </LiquidButton>

        <LiquidButton
          variant="primary"
          onClick={handleNext}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Lanjut ke Ringkasan Akhir
        </LiquidButton>

      </div>

    </div>
  )
}
import * as React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  User,
  MapPin,
  Users,
  Calendar,
  Target,
  Handshake,
  ArrowRight,
} from 'lucide-react'
import { LiquidInput } from '@/components/ui/Input'
import { LiquidDatePicker } from '@/components/ui/DatePicker'
import { LiquidChoiceCardGroup } from '@/components/ui/ChoiceCard'
import { LiquidTextarea } from '@/components/ui/Textarea'
import { ScoreMetricCard } from '@/components/ui/ScoreMetricCard'
import { ScoreChartCard } from '@/components/ui/ScoreChartCard'
import { LiquidSelect } from '@/components/ui/Select'
import { LiquidSuggestInput } from '@/components/ui/SuggestInput'
import { BONDING_RUBRICS } from '@/data/rubrics'
import { PIC_OPTIONS } from '@/data/pic'
import { useCommunityDirectory } from '@/lib/communities'
import { cleanName, normalizePic } from '@/lib/names'
import { calculateWeightedScore, type VisitFormData } from '@/types/form'

const OTHER_PIC = '__other__'

const PIC_SELECT_OPTIONS = [
  ...PIC_OPTIONS.map((name) => ({ value: name, label: name })),
  { value: OTHER_PIC, label: 'PIC lain (ketik nama)' },
]

// Spring overshoot untuk fase mengembang (iOS-like)
const TAP_SPRING: [number, number, number, number] = [0.34, 1.56, 0.64, 1]

// Minimal SaaS CTA: flat Steel Blue tanpa glow/border, radius 12px, elevasi
// halus. Spring press 0.95 -> 1.02 -> 1, panah bergeser saat disentuh.
const MinimalCta: React.FC<{
  onClick: () => void
  children: React.ReactNode
}> = ({ onClick, children }) => {
  const [pressed, setPressed] = React.useState(false)
  const lastActivateRef = React.useRef(0)
  const reducedMotion = useReducedMotion()
  const tapFx = !reducedMotion

  // Debounce 400ms mencegah double-tap memicu navigasi ganda
  const handleClick = () => {
    const now = performance.now()

    if (now - lastActivateRef.current < 400) return

    lastActivateRef.current = now
    onClick()
  }

  return (
    <motion.button
      type="button"
      initial={false}
      animate={
        tapFx
          ? pressed
            ? { scale: 0.95 }
            : { scale: [0.95, 1.02, 1] }
          : undefined
      }
      transition={
        tapFx
          ? pressed
            ? { duration: 0.1, ease: 'easeOut' }
            : { duration: 0.3, times: [0, 0.45, 1], ease: [TAP_SPRING, 'easeOut'] }
          : undefined
      }
      onPointerDown={() => tapFx && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={handleClick}
      className="relative inline-flex min-h-[44px] sm:min-h-[48px] cursor-pointer select-none items-center justify-center gap-2 rounded-full sm:rounded-xl bg-gradient-to-b from-[#4A94C9] to-[#317CB3] px-4 sm:px-6 text-[13px] sm:text-sm font-semibold text-white shadow-[0_1px_2px_rgba(24,35,51,0.12)] outline-none transition-colors duration-150 hover:from-[#4189BE] hover:to-[#2B6FA0] active:from-[#366899] active:to-[#1E628F] focus-visible:ring-2 focus-visible:ring-[#317CB3]/40 focus-visible:ring-offset-2"
    >
      {children}

      <motion.span
        aria-hidden="true"
        animate={tapFx ? { x: pressed ? 3 : 0 } : undefined}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="inline-flex shrink-0"
      >
        <ArrowRight className="w-4 h-4" />
      </motion.span>
    </motion.button>
  )
}

interface Step1BondingProps {
  formData: VisitFormData
  updateFormData: (fields: Partial<VisitFormData>) => void
  onNext: () => void
  errors?: Record<string, string>
}

const isScoreSet = (score: number | 'NA') =>
  score === 'NA' || (typeof score === 'number' && score >= 1 && score <= 5)

export const Step1Bonding: React.FC<Step1BondingProps> = ({
  formData,
  updateFormData,
  onNext,
  errors = {},
}) => {
  const [purposeError, setPurposeError] = React.useState(false)
  const [scoreErrors, setScoreErrors] = React.useState<Record<string, string>>({})
  const [localErrors, setLocalErrors] = React.useState<Record<string, string>>({})
  const [isOtherPic, setIsOtherPic] = React.useState(
    () => formData.pic !== '' && !PIC_OPTIONS.includes(formData.pic)
  )

  // PERHITUNGAN SKOR BONDING
  const bondingCalculation = React.useMemo(() => {
    return calculateWeightedScore(
      [formData.bondScore1, formData.bondScore2],
      [60, 40]
    )
  }, [formData.bondScore1, formData.bondScore2])

  // DATA VISUALISASI SKOR
  const chartItems = React.useMemo(() => [
    {
      id: 'bond1',
      name: '1. Two-Way Communication',
      weight: 60,
      value: formData.bondScore1,
    },
    {
      id: 'bond2',
      name: '2. Interaction Intensity',
      weight: 40,
      value: formData.bondScore2,
    },
  ], [formData.bondScore1, formData.bondScore2])

  // Indikator bonding yang sudah dinilai (skor 1-5), untuk KPI real-time
  const ratedCount = chartItems.filter(
    (item) =>
      typeof item.value === 'number' && item.value >= 1 && item.value <= 5
  ).length

  // AUTO SLIDE KE INDIKATOR BERIKUTNYA begitu satu skor selesai diisi.
  // Hanya terpicu saat transisi kosong -> terisi, agar revisi skor tidak menggulir paksa.
  const wasSetRef = React.useRef({
    bondScore1: isScoreSet(formData.bondScore1),
    bondScore2: isScoreSet(formData.bondScore2),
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
    bondScore1: {
      onChange: (val: number | 'NA') => {
        updateFormData({ bondScore1: val })
        handleScoreSelected('bondScore1', 'metric-bond2')

        setScoreErrors((prev) => ({
          ...prev,
          bondScore1: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ bondEvidence1: val }),
    },
    bondScore2: {
      onChange: (val: number | 'NA') => {
        updateFormData({ bondScore2: val })
        handleScoreSelected('bondScore2', 'footer-step1')

        setScoreErrors((prev) => ({
          ...prev,
          bondScore2: '',
        }))
      },
      onEvidenceChange: (val: string) => updateFormData({ bondEvidence2: val }),
    },
  }), [updateFormData, handleScoreSelected])

  // AUTO SCROLL DAN FOCUS
  const focusInvalidField = (fieldId: string) => {
    requestAnimationFrame(() => {
      const wrapper = document.getElementById(fieldId)

      if (!wrapper) return

      wrapper.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })

      const input = wrapper.querySelector(
        'button.score-option, input, select, textarea, button'
      ) as HTMLElement | null

      if (input) {
        setTimeout(() => input.focus(), 400)
      }
    })
  }

  const communityDirectory = useCommunityDirectory()
  const isNewCommunity =
    cleanName(formData.community).length >= 2 &&
    !communityDirectory.isKnown(formData.community)

  // VALIDASI SEBELUM MELANJUTKAN
  const handleNext = () => {

    // 1. VALIDASI TANGGAL KUNJUNGAN
    if (!formData.visitDate) {
      setLocalErrors((prev) => ({
        ...prev,
        visitDate: 'Tanggal kunjungan wajib dipilih.',
      }))

      focusInvalidField('field-date')
      return
    }

    setLocalErrors((prev) => ({
      ...prev,
      visitDate: '',
    }))

    // 2. VALIDASI INFORMASI KUNJUNGAN
    const informationFields: { key: string; value: string; minLength: number; message: string }[] = [
      {
        key: 'pic',
        value: formData.pic,
        minLength: 2,
        message: isOtherPic
          ? 'Nama PIC minimal 2 karakter.'
          : 'PIC Armada wajib dipilih.',
      },
      {
        key: 'community',
        value: formData.community,
        minLength: 2,
        message: 'Nama komunitas minimal 2 karakter.',
      },
      {
        key: 'location',
        value: formData.location,
        minLength: 3,
        message: 'Lokasi kunjungan minimal 3 karakter.',
      },
    ]

    const newErrors: Record<string, string> = {}

    informationFields.forEach((field) => {
      if (cleanName(field.value).length < field.minLength) {
        newErrors[field.key] = field.message
      }
    })

    setLocalErrors((prev) => ({
      ...prev,
      pic: newErrors.pic || '',
      community: newErrors.community || '',
      location: newErrors.location || '',
    }))

    if (Object.keys(newErrors).length > 0) {
      const firstInvalid = informationFields.find(
        (field) => newErrors[field.key]
      )

      if (firstInvalid) {
        focusInvalidField(
          firstInvalid.key === 'pic' && isOtherPic
            ? 'field-pic-other'
            : `field-${firstInvalid.key}`
        )
      }

      return
    }

    // Hanya kategori 1, 2, dan 3 yang boleh diteruskan.
    if (
      formData.communityCloseness !== '1' &&
      formData.communityCloseness !== '2' &&
      formData.communityCloseness !== '3'
    ) {
      setLocalErrors((prev) => ({
        ...prev,
        communityCloseness: 'Kategori kedekatan komunitas wajib dipilih.',
      }))
      focusInvalidField('field-communityCloseness')
      return
    }

    // 3. VALIDASI TUJUAN KEGIATAN
    if (!formData.purpose) {
      setPurposeError(true)
      focusInvalidField('field-purpose')
      return
    }

    setPurposeError(false)

    // 4. VALIDASI PENILAIAN BONDING
    const newScoreErrors: Record<string, string> = {}

    const validScore = (score: number | 'NA' | null | undefined) => {
      return (
        score === 'NA' ||
        (typeof score === 'number' && score >= 1 && score <= 5)
      )
    }

    if (!validScore(formData.bondScore1)) {
      newScoreErrors.bondScore1 =
        'Silakan pilih skor untuk Two-Way Communication.'
    }

    if (!validScore(formData.bondScore2)) {
      newScoreErrors.bondScore2 =
        'Silakan pilih skor untuk Interaction Intensity.'
    }

    setScoreErrors(newScoreErrors)

    if (Object.keys(newScoreErrors).length > 0) {
      if (newScoreErrors.bondScore1) {
        focusInvalidField('metric-bond1')
      } else {
        focusInvalidField('metric-bond2')
      }

      return
    }

    // 5. VALIDASI CATATAN UMUM
    if (formData.bondNote.trim().length < 2) {
      setLocalErrors((prev) => ({
        ...prev,
        bondNote: 'Catatan umum kunjungan wajib diisi minimal 2 karakter.',
      }))

      focusInvalidField('field-bondNote')
      return
    }

    setLocalErrors((prev) => ({
      ...prev,
      bondNote: '',
    }))

    // Dirapikan sebelum pindah, supaya ringkasan sama dengan yang dikirim.
    updateFormData({
      pic: normalizePic(formData.pic),
      community: communityDirectory.normalize(formData.community),
      location: cleanName(formData.location),
    })

    // 6. LANJUT: jeda singkat agar animasi tap selesai sebelum pindah section
    window.setTimeout(() => onNext(), 240)
  }

  return (
    <div className="form-step-content space-y-7">

      {/* SECTION HEADER */}
      <div>
        <div className="section-kicker mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#317CB3] bg-[#E8F3FB] border border-[#317CB3]/20 px-3 py-1 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-[#168B80]" aria-hidden="true" />
          <span>Bagian 1 dari 3</span>
        </div>

        <h2 className="section-heading">
          Informasi Kunjungan & Penilaian Bonding
        </h2>

        <p className="section-description mt-1.5">
          Catat identitas kunjungan lapangan tim BTL dan evaluasi kualitas interaksi awal dengan komunitas.
        </p>
      </div>

      {/* INFORMASI KUNJUNGAN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

        {/* TANGGAL */}
        <div id="field-date">
          <LiquidDatePicker
            label={
              <span className="form-label">
                <Calendar className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
                <span>Tanggal Kunjungan</span>
              </span>
            }
            value={formData.visitDate}
            onChange={(date) => {
              updateFormData({ visitDate: date })

              setLocalErrors((prev) => ({
                ...prev,
                visitDate: '',
              }))
            }}
            error={localErrors.visitDate || errors.visitDate}
          />
        </div>

        {/* PIC ARMADA */}
        <div className="space-y-3">
          <div id="field-pic">
            <LiquidSelect
              label={
                <span className="form-label">
                  <User className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
                  <span>PIC Armada</span>
                </span>
              }
              placeholder="Pilih PIC Armada"
              prefixIcon={<User className="w-4 h-4 text-[#317CB3]" />}
              options={PIC_SELECT_OPTIONS}
              value={isOtherPic ? OTHER_PIC : formData.pic}
              onChange={(value) => {
                setIsOtherPic(value === OTHER_PIC)
                updateFormData({ pic: value === OTHER_PIC ? '' : value })
                setLocalErrors((prev) => ({ ...prev, pic: '' }))
              }}
              error={isOtherPic ? undefined : localErrors.pic || errors.pic}
            />
          </div>

          {isOtherPic && (
            <div id="field-pic-other">
              <LiquidInput
                label="Nama PIC lain"
                placeholder="Contoh: Nama 1 & Nama 2"
                helperText="Tulis nama saja, tanpa nama tim."
                value={formData.pic}
                onChange={(e) => {
                  updateFormData({ pic: e.target.value })

                  if (cleanName(e.target.value).length >= 2) {
                    setLocalErrors((prev) => ({
                      ...prev,
                      pic: '',
                    }))
                  }
                }}
                clearable
                onClear={() => updateFormData({ pic: '' })}
                error={localErrors.pic || errors.pic}
              />
            </div>
          )}
        </div>

        {/* NAMA KOMUNITAS */}
        <div id="field-community">
          <LiquidSuggestInput
            label={
              <span className="form-label">
                <Users className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
                <span>Nama Komunitas</span>
              </span>
            }
            placeholder="Contoh: Teknik mesin UPI"
            prefixIcon={<Users className="w-4 h-4 text-[#317CB3]" />}
            value={formData.community}
            getSuggestions={communityDirectory.suggest}
            listLabel="Saran nama komunitas"
            onChange={(value) => {
              updateFormData({ community: value })

              if (cleanName(value).length >= 2) {
                setLocalErrors((prev) => ({
                  ...prev,
                  community: '',
                }))
              }
            }}
            helperText={
              isNewCommunity
                ? 'Belum ada di daftar. Periksa ejaannya, atau lanjutkan kalau memang komunitas baru.'
                : undefined
            }
            error={localErrors.community || errors.community}
          />
        </div>

        {/* LOKASI KUNJUNGAN */}
        <div id="field-location">
          <LiquidInput
            label={
              <span className="form-label">
                <MapPin className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
                <span>Lokasi Kunjungan</span>
              </span>
            }
            placeholder="Contoh: Kampus UPI"
            prefixIcon={<MapPin className="w-4 h-4 text-[#317CB3]" />}
            value={formData.location}
            onChange={(e) => {
              updateFormData({ location: e.target.value })

              if (e.target.value.trim().length >= 2) {
                setLocalErrors((prev) => ({
                  ...prev,
                  location: '',
                }))
              }
            }}
            clearable
            onClear={() => updateFormData({ location: '' })}
            error={localErrors.location || errors.location}
          />
        </div>

        {/* KATEGORI KEDEKATAN KOMUNITAS */}
        <div id="field-communityCloseness" className="md:col-span-2">
          <div className="mb-2">
            <span className="form-label">
              <Handshake className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
              <span>Kategori Kedekatan Komunitas</span>
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([
              {
                value: '1',
                description: 'Kurang dekat dengan komunitas',
              },
              {
                value: '2',
                description: 'Kedekatan netral dengan komunitas',
              },
              {
                value: '3',
                description: 'Sangat dekat dengan komunitas',
              },
            ] as const).map((item) => {
              const isSelected = formData.communityCloseness === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    updateFormData({ communityCloseness: item.value })
                    setLocalErrors((prev) => ({
                      ...prev,
                      communityCloseness: '',
                    }))
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#317CB3] bg-[#E8F3FB]/80 ring-2 ring-[#317CB3]/20 shadow-sm'
                      : 'border-slate-200/80 bg-white/75 hover:border-[#317CB3]/50 hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                      isSelected
                        ? 'bg-[#317CB3] text-white'
                        : 'bg-slate-100 text-[#182333]'
                    }`}
                  >
                    {item.value}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#182333] leading-snug">
                    {item.description}
                  </span>
                </button>
              )
            })}
          </div>
          {(localErrors.communityCloseness || errors.communityCloseness) && (
            <p role="alert" className="text-xs text-red-500 mt-1.5">
              {localErrors.communityCloseness || errors.communityCloseness}
            </p>
          )}
        </div>

      </div>

      {/* TUJUAN KEGIATAN */}
      <div id="field-purpose">
        <LiquidChoiceCardGroup
          label={
            <span className="form-label">
              <Target className="w-4 h-4 text-[#168B80]" aria-hidden="true" />
              <span>Tujuan Kegiatan Kunjungan</span>
            </span>
          }
          value={formData.purpose}
          onChange={(val) => {
            updateFormData({ purpose: val as 'bonding' | 'program' })
            setPurposeError(false)
          }}
          columns={2}
          items={[
            {
              id: 'bonding',
              title: 'Bonding (Menjalin Kedekatan)',
              description:
                'Kunjungan rutin untuk menjaga komunikasi, silaturahmi, dan hubungan baik dengan pengurus komunitas.',
              icon: (
                <div className="w-11 h-11 rounded-xl bg-[#E8F3FB] text-[#317CB3] flex items-center justify-center shrink-0">
                  <Handshake className="w-5 h-5" />
                </div>
              ),
            },
            {
              id: 'program',
              title: 'Diskusi Membahas Program',
              description:
                'Kunjungan untuk membahas ide gagasan, rencana kolaborasi, kebutuhan sponsor, atau evaluasi kegiatan bersama.',
              icon: (
                <div className="w-11 h-11 rounded-xl bg-[#E7F6F3] text-[#168B80] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
              ),
              badge: (
                <span className="choice-caption caption-violet">
                  Lanjut Relationship Evaluation
                </span>
              ),
            },
          ]}
        />

        {purposeError && (
          <p className="text-xs text-red-500 mt-2">
            Silakan pilih tujuan kegiatan kunjungan sebelum melanjutkan.
          </p>
        )}
      </div>

      {/* PENILAIAN BONDING */}
      <div className="space-y-4 pt-5 section-divider">

        <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
          <div>
            <h3 className="text-lg font-bold text-[#182333]">
              Penilaian Kualitas Interaksi Bonding
            </h3>

            <p className="text-xs text-[#526176] mt-0.5">
              Skor 1–5 berdasarkan bukti nyata selama interaksi berlangsung. Bobot: Two-Way 60%, Intensity 40%.
            </p>
          </div>
        </div>

        <div className="space-y-4">

          {/* INDIKATOR 1 */}
          <div id="metric-bond1">
            <ScoreMetricCard
              id="bond1"
              number={1}
              title="Two-Way Communication"
              weight={60}
              description="Sejauh mana komunikasi berlangsung dua arah secara timbal balik antara tim BTL dan komunitas."
              rubrics={BONDING_RUBRICS.bondScore1}
              value={formData.bondScore1}
              onChange={metricHandlers.bondScore1.onChange}
              evidence={formData.bondEvidence1}
              onEvidenceChange={metricHandlers.bondScore1.onEvidenceChange}
              showEvidence={false}
            />

            {scoreErrors.bondScore1 && (
              <p role="alert" className="text-xs text-red-500 mt-2">
                {scoreErrors.bondScore1}
              </p>
            )}
          </div>

          {/* INDIKATOR 2 */}
          <div id="metric-bond2">
            <ScoreMetricCard
              id="bond2"
              number={2}
              title="Interaction Intensity"
              weight={40}
              description="Tingkat keaktifan interaksi selama kunjungan, bukan sekadar durasi fisik waktu pertemuan."
              rubrics={BONDING_RUBRICS.bondScore2}
              value={formData.bondScore2}
              onChange={metricHandlers.bondScore2.onChange}
              evidence={formData.bondEvidence2}
              onEvidenceChange={metricHandlers.bondScore2.onEvidenceChange}
              showEvidence={false}
            />

            {scoreErrors.bondScore2 && (
              <p role="alert" className="text-xs text-red-500 mt-2">
                {scoreErrors.bondScore2}
              </p>
            )}
          </div>

        </div>
      </div>

      {/* REAL-TIME SCORE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">

        <div className="kpi-box kpi-highlight">
          <span className="block text-xs font-semibold text-[#246794]">
            Bonding Interaction Score
          </span>

          <div className="text-2xl font-bold text-[#317CB3] mt-1 tabular-nums">
            {bondingCalculation.score?.toFixed(1) ?? '-'}{' '}
            <span className="text-xs font-normal text-slate-500">
              / 100
            </span>
          </div>

          <p className="text-xs text-slate-600 mt-1">
            Skor tertimbang otomatis
          </p>
        </div>

        <div className="kpi-box">
          <span className="block text-xs font-semibold text-slate-600">
            Jumlah Indikator
          </span>

          <div className="text-2xl font-bold text-black mt-1 tabular-nums">
            {ratedCount} / 2
          </div>

          <p className="text-xs text-slate-500 mt-1">
            {ratedCount === 2
              ? 'Seluruh indikator bonding dinilai'
              : `${2 - ratedCount} indikator belum dinilai`}
          </p>
        </div>

        <div className="kpi-box">
          <span className="block text-xs font-semibold text-slate-600">
            Alur Langkah Berikutnya
          </span>

          <div className="text-sm font-semibold text-[#317CB3] mt-1 truncate">
            {formData.purpose === 'program'
              ? 'Section 2 · Relationship Evaluation'
              : formData.purpose === 'bonding'
                ? 'Section 3 · Ringkasan & Kirim'
                : 'Menunggu Pilihan Tujuan'}
          </div>

          <p className="text-xs text-slate-500 mt-1">
            {formData.purpose === 'program'
              ? 'Mengevaluasi 4 pilar Relationship Evaluation'
              : formData.purpose === 'bonding'
                ? 'Langsung verifikasi & simpan data'
                : 'Pilih tujuan kegiatan terlebih dahulu!'}
          </p>
        </div>

      </div>

      {/* VISUALISASI SKOR */}
      <ScoreChartCard
        title="Visualisasi Skor Interaksi Bonding"
        subtitle="Biru menunjukkan skor yang diperoleh; abu-abu menunjukkan sisa bobot."
        items={chartItems}
        totalScore={bondingCalculation.score}
      />

      {/* CATATAN UMUM KUNJUNGAN - WAJIB */}
      <div id="field-bondNote">
        <LiquidTextarea
          label="Catatan Umum Kunjungan (WAJIB)"
          placeholder="Contoh: kunjungan berjalan baik, pengurus menyambut positif..."
          value={formData.bondNote}
          onChange={(e) => {
            updateFormData({ bondNote: e.target.value })

            if (e.target.value.trim().length >= 2) {
              setLocalErrors((prev) => ({
                ...prev,
                bondNote: '',
              }))
            }
          }}
          maxLength={300}
          showCharCount
        />

        {localErrors.bondNote && (
          <p className="text-xs text-red-500 mt-1.5">
            {localErrors.bondNote}
          </p>
        )}
      </div>

      {/* ACTION FOOTER */}
      <div
        id="footer-step1"
        className="form-actions flex items-center justify-between gap-3 pt-5 border-t border-slate-200/70"
      >

        <span className="text-xs text-[#526176]">
          Pastikan data kunjungan terisi lengkap sebelum melanjutkan.
        </span>

        <MinimalCta onClick={handleNext}>
          {formData.purpose === 'program'
            ? 'Lanjut ke Relationship Evaluation'
            : 'Lanjut ke Output'}
        </MinimalCta>

      </div>

    </div>
  )
}
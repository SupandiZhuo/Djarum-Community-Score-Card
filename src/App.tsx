import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { LiquidProgressStepper } from '@/components/ui/ProgressStepper'
import { Step1Bonding } from '@/components/showcase/Step1Bonding'
import { Step2DCS } from '@/components/showcase/Step2DCS'
import { Step3Summary } from '@/components/showcase/Step3Summary'
import { visitFormSchema, type VisitFormData } from '@/types/form'
import { stepTransition } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Initial empty form state
const INITIAL_FORM_DATA: VisitFormData = {
  visitDate: '',
  pic: '',
  community: '',
  location: '',
  purpose: '' as VisitFormData['purpose'],

  bondScore1: 0,
  bondEvidence1: '',
  bondScore2: 0,
  bondEvidence2: '',
  bondNote: '',

  dcsScore3: 0,
  dcsEvidence3: '',
  dcsScore4: 0,
  dcsEvidence4: '',
  dcsScore2: 0,
  dcsEvidence2: '',
  dcsScore1: 0,
  dcsEvidence1: '',
  dcsAction: '',
}

export function App() {
  const [currentStep, setCurrentStep] = React.useState(0)
  const [step1Completed, setStep1Completed] = React.useState(false)
  const [step2Completed, setStep2Completed] = React.useState(false)
  const [formData, setFormData] = React.useState<VisitFormData>(INITIAL_FORM_DATA)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [atmoPaused, setAtmoPaused] = React.useState(false)

  // Lock per step yang dinamis: Section 2 hanya milik alur Program, dan
  // langsung terkunci lagi jika tujuan diubah ke Bonding. Data form tidak
  // pernah direset, jadi pilihan/skor lama kembali utuh saat alur kembali.
  const unlockedSteps = [
    true,
    step1Completed && formData.purpose === 'program',
    step1Completed && (formData.purpose === 'bonding' || step2Completed),
  ]

  const updateFormData = React.useCallback((fields: Partial<VisitFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }))

    setErrors((prev) => {
      if (!Object.keys(fields).some((key) => key in prev)) return prev

      const next = { ...prev }
      Object.keys(fields).forEach((k) => delete next[k])
      return next
    })
  }, [])

  // Validate step 1
  const validateStep1 = (): boolean => {
    const result = visitFormSchema.safeParse(formData)

    if (!result.success) {
      const fieldErrors: Record<string, string> = {}

      result.error.issues.forEach((issue) => {
        const path = issue.path[0]

        if (typeof path === 'string') {
          fieldErrors[path] = issue.message
        }
      })

      setErrors(fieldErrors)

      const step1Fields = [
        'visitDate',
        'pic',
        'community',
        'location',
        'purpose',
      ]

      const hasStep1Error = step1Fields.some((f) => fieldErrors[f])

      return !hasStep1Error
    }

    setErrors({})
    return true
  }

  const handleNextFromStep1 = () => {
    if (!validateStep1()) return

    if (formData.purpose === 'program') {
      setStep1Completed(true)
      setCurrentStep(1)
    } else {
      setStep1Completed(true)
      setCurrentStep(2)
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNextFromStep2 = () => {
    setStep2Completed(true)
    setCurrentStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Reset form to initial empty state
  const handleReset = () => {
    setFormData({ ...INITIAL_FORM_DATA })
    setCurrentStep(0)
    setStep1Completed(false)
    setStep2Completed(false)
    setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const formSteps = [
    {
      id: 'step-1',
      title: 'Informasi & Bonding',
      subtitle: 'Section 1',
    },
    {
      id: 'step-2',
      title: 'Evaluasi DCS Program',
      subtitle: formData.purpose === 'bonding'
        ? 'Dilewati (Bonding)'
        : 'Section 2',
    },
    {
      id: 'step-3',
      title: 'Verifikasi & Ekspor',
      subtitle: 'Section 3',
    },
  ]

  return (
    <div className="app-shell min-h-screen transition-colors duration-200">

      {/* Decorative animated backdrop; hidden from AT and pointer events.
           R-39: loop > 5s, jadi sediakan kontrol pause yang terlihat */}
      <div
        className={cn('atmosphere', atmoPaused && 'atmo-paused')}
        aria-hidden="true"
      >
        <div className="atmo-blob atmo-blob-1" />
        <div className="atmo-blob atmo-blob-2" />
        <div className="atmo-blob atmo-blob-3" />
        <div className="atmo-blob atmo-blob-4" />
        <div className="atmo-haze" />
        <div className="atmo-light" />
      </div>

      {/* FLOATING TOP NAVBAR */}
      <div className="top-navbar-wrapper">
        <header className="top-navbar">
          <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 sm:px-6 py-2">

            {/* BRAND */}
            <div className="flex min-w-0 items-center gap-3">
              <span className="brand-logo">
                <img
                  src="/Djarum_logo.svg"
                  alt="Logo PT Djarum"
                  width={40}
                  height={40}
                  loading="eager"
                  decoding="async"
                />
              </span>

              <div className="min-w-0">
                <div className="brand-name flex items-center">
                  <span>PT DJARUM</span>
                  <span className="brand-separator">/</span>
                  <span>BTL</span>
                </div>

                <p className="brand-subtitle truncate text-xs">
                  Community Development · Scorecard
                </p>
              </div>
            </div>

            {/* PRIMARY NAV */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">

              {/* PAUSE ANIMASI LATAR */}
              <button
                type="button"
                onClick={() => setAtmoPaused((prev) => !prev)}
                aria-pressed={atmoPaused}
                aria-label={
                  atmoPaused
                    ? 'Putar kembali animasi latar belakang'
                    : 'Jeda animasi latar belakang'
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-transparent text-[#526176] transition-colors duration-150 hover:bg-[#317CB3]/[0.06] hover:text-[#317CB3]"
              >
                {atmoPaused ? (
                  <Play className="w-4.5 h-4.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-4.5 h-4.5" aria-hidden="true" />
                )}
              </button>

              <a
                href="#scorecard-form"
                className="nav-tab nav-tab-active hidden sm:inline-flex"
              >
                Form Scorecard
              </a>
            </div>
          </div>
        </header>
      </div>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1180px] px-4 pb-14 pt-6 sm:px-7 sm:pt-8">

        {/* PAGE INTRO */}
        <div className="page-intro mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#317CB3] mb-2">
              <span>BTL Operations</span>
              <span className="text-slate-500 font-normal">&gt;</span>
              <span>Formulir Kunjungan</span>
            </div>

            <h1 className="page-title text-2xl sm:text-3xl font-bold text-[#182333] tracking-tight">
              Scorecard Kunjungan
            </h1>

            <p className="page-description mt-1.5 text-sm text-[#526176]">
              Dokumentasi kunjungan lapangan dan evaluasi hubungan dengan komunitas.
            </p>
          </div>

          {/* PROGRESS CARD */}
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-[#DCE4EE] shadow-sm min-w-[170px] self-start sm:self-end">
            <span className="block text-xs font-semibold text-[#526176]">
              Progres Formulir
            </span>

            <p className="mt-1 text-sm font-semibold text-[#182333]">
              Tahap {currentStep + 1}{' '}
              <span className="font-normal text-slate-500">
                dari 3
              </span>
            </p>

            {/* 3-SEGMENT PROGRESS PILL */}
            <div className="flex items-center gap-1.5 mt-2">
              {[0, 1, 2].map((stepIdx) => (
                <div
                  key={stepIdx}
                  className={cn(
                    'h-2 flex-1 rounded-full transition-all duration-300',
                    stepIdx <= currentStep
                      ? 'bg-gradient-to-r from-[#4A94C9] to-[#317CB3]'
                      : 'bg-slate-200'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* FORM */}
        <div id="scorecard-form" className="scroll-mt-28 space-y-5 sm:scroll-mt-32">

          <LiquidProgressStepper
            steps={formSteps}
            currentStep={currentStep}
            unlockedSteps={unlockedSteps}
            onStepClick={(index) => {
              // Step terkunci tidak bisa diakses; navigasi mundur bebas
              // dan seluruh pilihan sebelumnya tetap tersimpan di formData.
              if (unlockedSteps[index]) {
                setCurrentStep(index)
              }
            }}
          />

          <section
            className="scorecard-sheet"
            aria-label="Formulir scorecard kunjungan"
          >
            <AnimatePresence mode="wait">

              {/* SECTION 1 */}
              {currentStep === 0 && (
                <motion.div
                  key="step-0"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={stepTransition}
                >
                  <Step1Bonding
                    formData={formData}
                    updateFormData={updateFormData}
                    onNext={handleNextFromStep1}
                    errors={errors}
                  />
                </motion.div>
              )}

              {/* SECTION 2 */}
              {currentStep === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={stepTransition}
                >
                  <Step2DCS
                    formData={formData}
                    updateFormData={updateFormData}
                    onPrev={() => setCurrentStep(0)}
                    onNext={handleNextFromStep2}
                  />
                </motion.div>
              )}

              {/* SECTION 3 */}
              {currentStep === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={stepTransition}
                >
                  <Step3Summary
                    formData={formData}
                    onPrev={() => setCurrentStep(
                      formData.purpose === 'program' ? 1 : 0
                    )}
                    onReset={handleReset}
                  />
                </motion.div>
              )}

            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="app-footer mx-auto flex max-w-[1180px] flex-col justify-between gap-2 px-5 py-6 text-xs sm:flex-row sm:px-7">
        <span>© PT Djarum · BTL Community Development</span>
        <span>Scorecard System · Community Development</span>
      </footer>

    </div>
  )
}

export default App
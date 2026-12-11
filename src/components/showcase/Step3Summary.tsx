import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  CheckCircle2,
  Calendar,
  User,
  MapPin,
  Users,
  RotateCcw,
  MessageSquare,
  ClipboardCheck,
  Handshake,
} from 'lucide-react'
import { LiquidButton } from '@/components/ui/Button'
import { LiquidBadge } from '@/components/ui/Badge'
import { calculateWeightedScore, type VisitFormData } from '@/types/form'
import { PREMIUM_EASING } from '@/lib/motion'
import { submitToGoogleSheets, generateVisitId } from '@/lib/googleSheets'

interface Step3SummaryProps {
  formData: VisitFormData
  onPrev: () => void
  onReset: () => void
}

export const Step3Summary: React.FC<Step3SummaryProps> = ({
  formData,
  onPrev,
  onReset,
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [refNumber, setRefNumber] = React.useState('')
  const [submitError, setSubmitError] = React.useState('')
  const successRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (submitted && successRef.current) {
      successRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [submitted])

  const isProgram = formData.purpose === 'program'
  const communityCloseness = formData.communityCloseness
  const hasValidCommunityCloseness =
    communityCloseness === '1' ||
    communityCloseness === '2' ||
    communityCloseness === '3'

  const communityClosenessLabel =
    communityCloseness === '1'
      ? '1. Kurang dekat dengan komunitas'
      : communityCloseness === '2'
        ? '2. Kedekatan netral dengan komunitas'
        : communityCloseness === '3'
          ? '3. Sangat dekat dengan komunitas'
          : 'Belum dipilih'

  const bondingCalc = React.useMemo(() => {
    return calculateWeightedScore(
      [formData.bondScore1, formData.bondScore2],
      [60, 40]
    )
  }, [formData.bondScore1, formData.bondScore2])

  // Jumlah indikator bonding yang benar-benar dinilai (skor 1-5)
  const bondRatedCount = [formData.bondScore1, formData.bondScore2].filter(
    (score) => typeof score === 'number' && score >= 1 && score <= 5
  ).length

  const dcsCalc = React.useMemo(() => {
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

  // SUBMIT KE GOOGLE SHEETS
  const handleSubmit = async () => {
    if (isSubmitting || submitted) return

    // Validasi ulang sebelum mengirim, termasuk untuk draft lama.
    if (!hasValidCommunityCloseness) {
      setSubmitError('Kategori kedekatan komunitas wajib dipilih (1, 2, atau 3). Silakan kembali ke Bagian 1.')
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      // Pertahankan seluruh field lama dan sertakan kategori secara eksplisit.
      // googleSheets.ts harus memetakan field ini ke payload request.
      const submissionData: VisitFormData = {
        ...formData,
        communityCloseness,
      }
      const fallbackId = generateVisitId(submissionData)
      const result = await submitToGoogleSheets(submissionData)

      if (!result.success) {
        throw new Error(result.message || 'Data gagal disimpan ke Google Sheets.')
      }

      setRefNumber(result.visit_id || fallbackId)
      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menyimpan laporan.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="form-step-content space-y-7">
      {/* Header */}
      <div>
        <div className="section-kicker mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#168B80] bg-[#E7F6F3] border border-[#168B80]/20 px-3 py-1 rounded-lg">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#168B80]" aria-hidden="true" />
          <span>Bagian 3 dari 3 · Verifikasi & Ekspor</span>
        </div>
        <h2 className="section-heading">
          Ringkasan Eksekutif Kunjungan Komunitas
        </h2>
        <p className="section-description mt-1.5">
          Tinjau seluruh data penilaian interaksi dan evaluasi kerja sama sebelum laporan disimpan ke database.
        </p>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="kpi-box">
          <span className="text-xs font-semibold text-slate-600">
            Tujuan Kunjungan
          </span>
          <div className="text-sm font-semibold text-[#317CB3] mt-1 truncate">
            {isProgram ? 'Diskusi Program' : 'Bonding Komunitas'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isProgram ? '2 Bagian Evaluasi' : '1 Bagian Evaluasi'}
          </p>
        </div>

        <div className="kpi-box">
          <span className="text-xs font-semibold text-slate-600">
            Bonding Score
          </span>
          <div className="text-2xl font-bold text-[#182333] mt-0.5 tabular-nums">
            {bondingCalc.score?.toFixed(1) || '0'}{' '}
            <span className="text-xs font-normal text-[#526176]">/ 100</span>
          </div>
          <div className="mt-1.5">
            <LiquidBadge variant="brand" size="sm">
              {bondRatedCount === 2
                ? '2 Indikator Dinilai'
                : `${bondRatedCount} dari 2 Indikator Dinilai`}
            </LiquidBadge>
          </div>
        </div>

        <div className="kpi-box">
          <span className="text-xs font-semibold text-[#526176]">
            Relationship Evaluation Score
          </span>
          <div className="text-2xl font-bold text-[#182333] mt-0.5 tabular-nums">
            {isProgram ? (
              <>
                {dcsCalc.score?.toFixed(1) || '0'}{' '}
                <span className="text-xs font-normal text-[#526176]">/ 100</span>
              </>
            ) : (
              <span className="text-base text-slate-500 font-semibold">Tidak Diisi</span>
            )}
          </div>
          <div className="mt-1.5">
            <LiquidBadge variant={isProgram ? 'success' : 'neutral'} size="sm">
              {isProgram ? `Cakupan ${dcsCalc.coverage}%` : 'Hanya Bonding'}
            </LiquidBadge>
          </div>
        </div>

        <div className="kpi-box kpi-highlight">
          <span className="text-xs font-semibold text-[#246794]">
            Status Scorecard
          </span>
          <div className="text-sm font-bold text-emerald-600 flex items-center gap-1.5 mt-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Siap Diarsip</span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            PT Djarum BTL Standard
          </p>
        </div>
      </div>

      {/* Summary Content Cards */}
      <div className="space-y-4">
        {/* Card 1: Visit Details */}
        <div className="summary-card">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
            <h3 className="text-sm font-bold text-[#182333] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#317CB3]" />
              Informasi Umum Kunjungan
            </h3>
            <span className="text-xs text-slate-500">Section 1 Info</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Tanggal Kunjungan
              </span>
              <span className="font-semibold text-[#182333]">
                {formData.visitDate || '-'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> PIC Armada
              </span>
              <span className="font-semibold text-[#182333]">
                {formData.pic || '-'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Nama Komunitas
              </span>
              <span className="font-semibold text-[#182333]">
                {formData.community || '-'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Lokasi Kunjungan
              </span>
              <span className="font-semibold text-[#182333]">
                {formData.location || '-'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-slate-100 sm:col-span-2">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Handshake className="w-3.5 h-3.5 shrink-0" /> Kategori Kedekatan Komunitas
              </span>
              <span className="font-semibold text-[#182333]">
                {communityClosenessLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Section Bonding Summary */}
        <div className="summary-card">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
            <h3 className="text-sm font-bold text-[#182333] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#317CB3]" />
              Detail Penilaian Bonding
            </h3>
            <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#317CB3]">
              Skor: {bondingCalc.score?.toFixed(1) || '0'} / 100
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[11px] font-bold text-white">
                    1
                  </span>
                  <span className="truncate text-sm font-bold text-[#182333]">
                    Two-Way Communication
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EEF2F6] px-2 py-0.5 text-[11px] font-semibold text-[#526176]">
                    Bobot 60%
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2.5 py-1 text-xs font-bold text-[#317CB3]">
                  Skor {formData.bondScore1} / 5
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[11px] font-bold text-white">
                    2
                  </span>
                  <span className="truncate text-sm font-bold text-[#182333]">
                    Interaction Intensity
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EEF2F6] px-2 py-0.5 text-[11px] font-semibold text-[#526176]">
                    Bobot 40%
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2.5 py-1 text-xs font-bold text-[#317CB3]">
                  Skor {formData.bondScore2} / 5
                </span>
              </div>
            </div>

            {formData.bondNote && (
              <div className="pt-2 text-slate-600">
                <strong className="text-[#182333]">Catatan Umum:</strong>{' '}
                {formData.bondNote}
              </div>
            )}
          </div>
        </div>

        {/* Card 3: Section Relationship Evaluation Summary (Conditional) */}
        {isProgram ? (
          <div className="summary-card">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
              <h3 className="text-sm font-bold text-[#182333] flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#317CB3]" />
                Detail Relationship Evaluation
              </h3>
              <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#317CB3]">
                Skor: {dcsCalc.score?.toFixed(1) || '0'} / 100
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[10px] font-bold text-white">
                      1
                    </span>
                    <span className="truncate text-xs font-bold text-[#182333]">
                      Satisfaction
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                      20%
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2 py-0.5 text-[11px] font-bold text-[#317CB3]">
                    {formData.dcsScore3 === 'NA' ? 'N/A' : `${formData.dcsScore3} / 5`}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[10px] font-bold text-white">
                      2
                    </span>
                    <span className="truncate text-xs font-bold text-[#182333]">
                      Trust
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                      15%
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2 py-0.5 text-[11px] font-bold text-[#317CB3]">
                    {formData.dcsScore4 === 'NA' ? 'N/A' : `${formData.dcsScore4} / 5`}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[10px] font-bold text-white">
                      3
                    </span>
                    <span className="truncate text-xs font-bold text-[#182333]">
                      Collaboration
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                      30%
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2 py-0.5 text-[11px] font-bold text-[#317CB3]">
                    {formData.dcsScore2 === 'NA' ? 'N/A' : `${formData.dcsScore2} / 5`}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#317CB3] text-[10px] font-bold text-white">
                      4
                    </span>
                    <span className="truncate text-xs font-bold text-[#182333]">
                      Commitment
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                      35%
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#317CB3]/10 px-2 py-0.5 text-[11px] font-bold text-[#317CB3]">
                    {formData.dcsScore1 === 'NA' ? 'N/A' : `${formData.dcsScore1} / 5`}
                  </span>
                </div>
              </div>
            </div>

            {formData.dcsAction && (
              <div className="p-3 rounded-xl bg-[#317CB3]/5 border border-[#317CB3]/20 text-xs mb-3">
                <strong className="text-[#317CB3]">
                  Rencana Tindak Lanjut:
                </strong>{' '}
                <span className="text-slate-700">
                  {formData.dcsAction}
                </span>
              </div>
            )}

            {formData.dcsNote && (
              <div className="pt-1 text-xs text-slate-600">
                <strong className="text-[#182333]">Catatan Umum:</strong>{' '}
                {formData.dcsNote}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-100/60 border border-slate-200/70 text-xs text-slate-500">
            <em>Section 2 (Relationship Evaluation) tidak diisi karena kunjungan berfokus pada bonding.</em>
          </div>
        )}
      </div>

      {/* Submission Success Dialog (Paling Bawah) */}
      <AnimatePresence>
        {submitted && (
          <motion.div
            ref={successRef}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: PREMIUM_EASING }}
            className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">
                  Laporan Scorecard Berhasil Disimpan
                </h3>
                <p className="text-xs text-emerald-700/80 mt-0.5">
                  Data kunjungan berhasil dikirim ke database Google Sheets. Nomor Referensi: <span className="font-mono font-bold tracking-wider">{refNumber || '-'}</span>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <LiquidButton
                size="sm"
                variant="outline"
                onClick={onReset}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Buat Formulir Baru
              </LiquidButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pesan Error Submit */}
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/70 no-print">
        <LiquidButton
          variant="secondary"
          onClick={onPrev}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Kembali Ubah Data
        </LiquidButton>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* TOMBOL ASLI - TETAP DIGUNAKAN */}
          <LiquidButton
            variant="primary"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            disabled={isSubmitting || submitted}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            {submitted ? 'Tersimpan' : 'Submit & Simpan Laporan'}
          </LiquidButton>
        </div>
      </div>
    </div>
  )
}
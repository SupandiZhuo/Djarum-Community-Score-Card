import type { RubricLevel } from '@/components/ui/ScoreMetricCard'

export const BONDING_RUBRICS: Record<string, RubricLevel[]> = {
  bondScore1: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas hampir tidak memberikan respons terhadap komunikasi atau pertanyaan dari tim Armada.' },
    { level: 2, label: 'Rendah', description: 'Komunitas memberikan respons singkat dan terbatas; percakapan lebih banyak dimulai dan diarahkan oleh tim Armada.' },
    { level: 3, label: 'Cukup', description: 'Komunitas mulai terlibat dalam tanya jawab dengan tim Armada, tetapi belum secara konsisten memberikan tanggapan atau pertanyaan.' },
    { level: 4, label: 'Baik', description: 'Komunitas aktif bertanya, menjawab, dan menanggapi pembicaraan dengan tim Armada.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas secara aktif membangun komunikasi dua arah dengan tim Armada, termasuk memulai percakapan dan menyampaikan pendapat secara terbuka.' },
  ],
  bondScore2: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas hampir tidak terlibat dalam interaksi selama kunjungan dan percakapan cepat terhenti.' },
    { level: 2, label: 'Rendah', description: 'Komunitas hanya sesekali berinteraksi dengan tim Armada dan membutuhkan banyak dorongan untuk terlibat.' },
    { level: 3, label: 'Cukup', description: 'Komunitas cukup terlibat dalam interaksi, tetapi masih terdapat beberapa jeda ketika komunitas tidak aktif berkomunikasi.' },
    { level: 4, label: 'Baik', description: 'Komunitas terlibat aktif dalam interaksi dan mampu menjaga percakapan tetap berjalan sepanjang sebagian besar kunjungan.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas menunjukkan keterlibatan yang sangat aktif dan konsisten, sehingga interaksi dengan tim Armada berlangsung natural sepanjang kunjungan.' },
  ],
}

export const DCS_RUBRICS: Record<string, RubricLevel[]> = {
  // Satisfaction
  dcsScore3: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas menyampaikan keluhan atau ketidakpuasan terhadap interaksi maupun kerja sama dengan tim Armada.' },
    { level: 2, label: 'Rendah', description: 'Komunitas menyampaikan beberapa hal yang belum sesuai dengan harapan mereka.' },
    { level: 3, label: 'Cukup', description: 'Komunitas memberikan tanggapan positif, tetapi masih menyampaikan hal yang perlu diperbaiki.' },
    { level: 4, label: 'Baik', description: 'Komunitas memberikan tanggapan positif dan menyatakan kepuasan terhadap interaksi maupun kerja sama.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas menyampaikan kepuasan dan menunjukkan antusiasme untuk melanjutkan kerja sama.' },
  ],

  // Trust
  dcsScore4: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas tidak bersedia membahas kebutuhan atau kendala yang dihadapi.' },
    { level: 2, label: 'Rendah', description: 'Komunitas menjawab pertanyaan secara singkat dan hanya memberikan informasi secara terbatas.' },
    { level: 3, label: 'Cukup', description: 'Komunitas bersedia menjawab pertanyaan dan menyampaikan informasi ketika diminta.' },
    { level: 4, label: 'Baik', description: 'Komunitas secara terbuka menyampaikan kebutuhan, pendapat, dan kendala yang dihadapi.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas secara proaktif berbagi informasi, menyampaikan kendala, dan meminta masukan kepada tim Armada.' },
  ],

  // Collaboration & Participation
  dcsScore2: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas tidak menunjukkan keterlibatan atau kontribusi dalam pembahasan program meskipun telah diberikan kesempatan.' },
    { level: 2, label: 'Rendah', description: 'Komunitas hanya terlibat secara terbatas dan cenderung pasif dalam memberikan masukan atau dukungan terhadap program.' },
    { level: 3, label: 'Cukup', description: 'Komunitas ikut berpartisipasi dalam pembahasan dan memberikan masukan atau kontribusi dasar terhadap program.' },
    { level: 4, label: 'Baik', description: 'Komunitas aktif memberikan masukan, mengambil peran, atau menawarkan bentuk dukungan terhadap pelaksanaan program.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas secara proaktif mengajukan ide, mengambil peran, dan menawarkan kontribusi nyata untuk mendukung keberhasilan program.' },
  ],

  // Commitment
  dcsScore1: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas tidak menunjukkan kesediaan untuk melanjutkan kerja sama dengan tim Armada.' },
    { level: 2, label: 'Rendah', description: 'Komunitas masih ragu untuk melanjutkan kerja sama dan belum menunjukkan kesediaan untuk mengambil komitmen lebih lanjut.' },
    { level: 3, label: 'Cukup', description: 'Komunitas bersedia melanjutkan kerja sama, tetapi komitmen terhadap rencana atau tindak lanjut berikutnya belum sepenuhnya jelas.' },
    { level: 4, label: 'Baik', description: 'Komunitas menunjukkan kesediaan untuk melanjutkan kerja sama dan menyepakati rencana tindak lanjut yang jelas.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas menunjukkan komitmen kuat untuk menjaga keberlanjutan kerja sama, konsisten menjalankan kesepakatan, dan terbuka terhadap kolaborasi berikutnya.' },
  ],
}
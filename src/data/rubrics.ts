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
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas menyatakan ketidakpuasan terhadap pembahasan atau proses kerja sama dengan tim Armada.' },
    { level: 2, label: 'Rendah', description: 'Komunitas merasa kurang puas karena terdapat beberapa kebutuhan atau harapan yang belum terpenuhi.' },
    { level: 3, label: 'Cukup', description: 'Komunitas merasa cukup puas terhadap pembahasan, meskipun masih terdapat hal yang perlu diperbaiki.' },
    { level: 4, label: 'Baik', description: 'Komunitas merasa puas karena pembahasan dan solusi yang ditawarkan tim Armada sesuai dengan kebutuhan mereka.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas menyatakan sangat puas dan merasakan manfaat positif dari proses diskusi maupun kerja sama dengan tim Armada.' },
  ],

  // Trust
  dcsScore4: [
    { level: 1, label: 'Sangat Rendah', description: 'Komunitas menunjukkan ketidakpercayaan terhadap tim Armada dan meragukan informasi atau kesepakatan yang disampaikan.' },
    { level: 2, label: 'Rendah', description: 'Komunitas masih kurang percaya terhadap tim Armada sehingga membutuhkan banyak konfirmasi sebelum menerima informasi atau kesepakatan.' },
    { level: 3, label: 'Cukup', description: 'Komunitas menunjukkan kepercayaan dasar terhadap tim Armada, tetapi masih membutuhkan kepastian pada beberapa informasi atau kesepakatan.' },
    { level: 4, label: 'Baik', description: 'Komunitas menunjukkan kepercayaan terhadap tim Armada dan menerima informasi maupun proses koordinasi dengan baik.' },
    { level: 5, label: 'Sangat Baik', description: 'Komunitas memiliki kepercayaan kuat terhadap tim Armada dan terbuka menyampaikan kebutuhan, kondisi, maupun kendala yang dihadapi.' },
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
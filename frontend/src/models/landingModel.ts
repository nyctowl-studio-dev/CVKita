export interface ProfileHistoryItem {
  id: string
  role: string
  company: string
  period: string
  rating: string
}

export interface ProfileExample {
  name: string
  city: string
  status: string
  history: readonly ProfileHistoryItem[]
  ownerComment: {
    text: string
    author: string
  }
  skills: readonly string[]
}

export interface StepItem {
  number: number
  title: string
  description: string
}

export const SAMPLE_PROFILE: ProfileExample = {
  name: 'Rina Wulandari',
  city: 'Yogyakarta',
  status: 'Terbuka untuk kerja',
  history: [
    {
      id: 'h1',
      role: 'Staf produksi roti',
      company: 'Toko Roti Harum Jaya',
      period: 'Mar 2025 – Okt 2026',
      rating: '4,8 dari 5',
    },
    {
      id: 'h2',
      role: 'Asisten dapur',
      company: 'Warung Makan Sari Rasa',
      period: 'Jul 2024 – Feb 2025',
      rating: '4,6 dari 5',
    },
  ],
  ownerComment: {
    text: 'Cepat beradaptasi di jadwal pagi dan teliti saat menimbang bahan.',
    author: 'Hendra Wijaya, pemilik Toko Roti Harum Jaya',
  },
  skills: ['Adonan dasar', 'Kebersihan dapur', 'Pengemasan', 'Kerja tim'],
}

export const APPLICANT_STEPS: readonly StepItem[] = [
  {
    number: 1,
    title: 'Buat profil',
    description: 'Tulis pengalaman, keahlian, kota, dan status kerja Anda dalam satu halaman.',
  },
  {
    number: 2,
    title: 'Lamar loker',
    description: 'Pilih lowongan UMKM yang sesuai jadwal dan kemampuan Anda.',
  },
  {
    number: 3,
    title: 'Kumpulkan ulasan',
    description: 'Riwayat diterima kerja dan ulasan pemilik usaha tercatat otomatis di profil Anda.',
  },
]

export const COMPANY_STEPS: readonly StepItem[] = [
  {
    number: 1,
    title: 'Buat profil usaha',
    description: 'Lengkapi bidang usaha, alamat, dan informasi dasar agar pelamar mengenal tempat kerja Anda.',
  },
  {
    number: 2,
    title: 'Pasang loker',
    description: 'Tuliskan posisi, tipe kerja, lokasi, dan upah secara jelas.',
  },
  {
    number: 3,
    title: 'Catat yang diterima dan beri ulasan',
    description: 'Perbarui status pelamar yang diterima kerja dan berikan ulasan sesuai pengalaman kerja.',
  },
]

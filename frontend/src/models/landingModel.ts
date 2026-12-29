import { apiGet } from './apiClient'

export type JobTypeFilter = 'Semua' | 'Penuh Waktu' | 'Paruh Waktu' | 'Shift' | 'Harian'

export interface HelloResponse {
  message: string
  status: string
}

export type BackendConnectionState =
  | { status: 'loading' }
  | { status: 'connected'; message: string }
  | { status: 'error'; message: string }

export type JobPreviewState = 'loading' | 'ready' | 'empty' | 'error'

export interface JobPreview {
  slug: string
  title: string
  company: string
  companySlug: string
  type: Exclude<JobTypeFilter, 'Semua'>
  location: string
  salaryRange: string
  postedLabel: string
  isHiringUrgent: boolean
  skills: readonly string[]
}

export interface FeatureHighlight {
  id: string
  code: string
  title: string
  description: string
}

export interface StepItem {
  number: string
  title: string
  description: string
}

export const JOB_TYPE_FILTERS: readonly JobTypeFilter[] = [
  'Semua',
  'Penuh Waktu',
  'Paruh Waktu',
  'Shift',
  'Harian',
]

export const PLATFORM_HIGHLIGHTS: readonly FeatureHighlight[] = [
  {
    id: 'rating',
    code: '01',
    title: 'Rating dan ulasan terverifikasi',
    description:
      'UMKM dapat memberi penilaian berbasis pengalaman kerja nyata sehingga rekam jejak pelamar terbangun dengan adil.',
  },
  {
    id: 'hired-tracking',
    code: '02',
    title: 'Riwayat diterima kerja yang jelas',
    description:
      'Status lamaran dan jumlah rekrutmen tercatat secara global maupun per UMKM, tanpa proses yang mengambang.',
  },
  {
    id: 'discussion',
    code: '03',
    title: 'Diskusi langsung pada CV dan loker',
    description:
      'Kolom komentar terstruktur memudahkan tanya jawab soal jam kerja, lokasi, dan kebutuhan posisi sebelum wawancara.',
  },
]

export const APPLICANT_STEPS: readonly StepItem[] = [
  {
    number: '01',
    title: 'Susun profil CV ringkas',
    description: 'Tampilkan pengalaman, keahlian, lokasi, dan status ketersediaan kerja Anda dalam satu tautan.',
  },
  {
    number: '02',
    title: 'Lamar loker UMKM terdekat',
    description: 'Pilih posisi yang sesuai jadwal dan keahlian, lengkap dengan rincian tipe kerja dan kisaran upah.',
  },
  {
    number: '03',
    title: 'Pantau status dan bangun reputasi',
    description: 'Terima notifikasi setiap perubahan lamaran serta kumpulkan ulasan kerja dari tempat Anda bekerja.',
  },
]

export const COMPANY_STEPS: readonly StepItem[] = [
  {
    number: '01',
    title: 'Lengkapi profil usaha',
    description: 'Kenalkan bidang usaha, alamat, dan suasana kerja agar pelamar yakin sebelum mengirimkan lamaran.',
  },
  {
    number: '02',
    title: 'Terbitkan lowongan kerja',
    description: 'Atur tipe kerja penuh waktu, paruh waktu, shift, atau harian sesuai kebutuhan operasional usaha.',
  },
  {
    number: '03',
    title: 'Tinjau pelamar dan beri ulasan',
    description: 'Bandingkan riwayat diterima kerja, diskusikan detail di komentar, lalu tandai pelamar yang diterima.',
  },
]

/**
 * Data contoh lokal untuk pratinjau landing page selama endpoint publik
 * /api/v1/jobs belum tersedia di backend.
 */
export const SAMPLE_JOBS: readonly JobPreview[] = [
  {
    slug: 'barista-kopi-tuku-nusantara',
    title: 'Barista & Peracik Minuman',
    company: 'Kedai Kopi Pagi Sari',
    companySlug: 'kedai-kopi-pagi-sari',
    type: 'Shift',
    location: 'Bandung',
    salaryRange: 'Rp2,4 – 3,1 jt',
    postedLabel: '2 jam lalu',
    isHiringUrgent: true,
    skills: ['Espresso', 'Pelayanan', 'Kasir POS'],
  },
  {
    slug: 'staf-produksi-roti-hangat-selatan',
    title: 'Staf Produksi Roti & Pastry',
    company: 'Toko Roti Harum Jaya',
    companySlug: 'toko-roti-harum-jaya',
    type: 'Penuh Waktu',
    location: 'Yogyakarta',
    salaryRange: 'Rp2,8 – 3,6 jt',
    postedLabel: 'Kemarin',
    isHiringUrgent: true,
    skills: ['Adonan dasar', 'Higiene dapur', 'Pengemasan'],
  },
  {
    slug: 'admin-pesanan-batik-kirana',
    title: 'Admin Pesanan & Chat Pelanggan',
    company: 'Rumah Batik Kirana',
    companySlug: 'rumah-batik-kirana',
    type: 'Paruh Waktu',
    location: 'Solo',
    salaryRange: 'Rp1,8 – 2,3 jt',
    postedLabel: '2 hari lalu',
    isHiringUrgent: false,
    skills: ['Admin marketplace', 'Pencatatan stok', 'Komunikasi'],
  },
  {
    slug: 'kru-dapur-harian-soto-mba-ning',
    title: 'Kru Dapur Akhir Pekan',
    company: 'Warung Makan Mba Ning',
    companySlug: 'warung-makan-mba-ning',
    type: 'Harian',
    location: 'Semarang',
    salaryRange: 'Rp130 rb / hari',
    postedLabel: '3 hari lalu',
    isHiringUrgent: false,
    skills: ['Persiapan bahan', 'Kebersihan', 'Kerja tim'],
  },
  {
    slug: 'operator-sablon-karya-lokal-studio',
    title: 'Operator Sablon & Finishing',
    company: 'Karya Lokal Sablon',
    companySlug: 'karya-lokal-sablon',
    type: 'Penuh Waktu',
    location: 'Surabaya',
    salaryRange: 'Rp2,7 – 3,4 jt',
    postedLabel: '4 hari lalu',
    isHiringUrgent: true,
    skills: ['Sablon plastisol', 'QC kain', 'Perawatan alat'],
  },
  {
    slug: 'kurir-antar-pesanan-laundry-bersih-kilat',
    title: 'Kurir Antar Jemput Laundry',
    company: 'Laundry Bersih Rapi',
    companySlug: 'laundry-bersih-rapi',
    type: 'Shift',
    location: 'Depok',
    salaryRange: 'Rp2,2 – 2,8 jt',
    postedLabel: '5 hari lalu',
    isHiringUrgent: false,
    skills: ['SIM C', 'Rute lokal', 'Pencatatan nota'],
  },
]

export async function fetchSystemStatus(signal?: AbortSignal): Promise<HelloResponse> {
  return apiGet<HelloResponse>('/api/hello', signal)
}

export function filterJobsByType(
  jobs: readonly JobPreview[],
  filter: JobTypeFilter,
): readonly JobPreview[] {
  if (filter === 'Semua') return jobs
  return jobs.filter((job) => job.type === filter)
}

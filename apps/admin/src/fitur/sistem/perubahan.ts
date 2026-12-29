import { formatRupiah } from '@ranata/shared';

/** Nama kolom seperti yang tertulis di form, supaya riwayat terbaca tanpa istilah database. */
const LABEL: Record<string, string> = {
  about: 'Tentang perusahaan',
  address: 'Alamat',
  aktif: 'Tampilkan pengumuman',
  answer: 'Jawaban',
  areas: 'Area',
  bio: 'Profil singkat',
  caption: 'Teks di bawah foto',
  category_id: 'Kategori',
  city: 'Kota',
  concerns: 'Keluhan',
  deleted_at: 'Di Sampah',
  description: 'Deskripsi',
  detail: 'Penjelasan',
  directions: 'Cara datang',
  email: 'Email',
  full_name: 'Nama',
  group_name: 'Rangkaian',
  history: 'Sejarah singkat',
  image_alt: 'Keterangan foto',
  image_path: 'Foto',
  includes: 'Termasuk',
  internal_note: 'Catatan internal',
  is_active: 'Aktif',
  is_published: 'Tampil di situs',
  key: 'Kode',
  kind: 'Jenis',
  label: 'Nama/varian',
  latitude: 'Latitude',
  legal_name: 'Nama resmi',
  license_number: 'Nomor izin',
  longitude: 'Longitude',
  maps_name: 'Nama di Google Maps',
  mission: 'Misi',
  name: 'Nama',
  needs_review: 'Perlu dicek',
  normal_price: 'Harga normal',
  note: 'Catatan',
  opening_hours: 'Jam buka',
  position: 'Jabatan',
  price: 'Harga',
  price_max: 'Harga tertinggi',
  product_group: 'Kelompok',
  province: 'Provinsi',
  question: 'Pertanyaan',
  role: 'Peran',
  shopee_url: 'Tautan Shopee',
  size_label: 'Ukuran',
  slug: 'Alamat halaman',
  sort_order: 'Urutan',
  tagline: 'Keterangan singkat',
  teks: 'Teks pengumuman',
  title: 'Judul',
  treatment_id: 'Treatment',
  unit: 'Satuan',
  value: 'Isi',
  vision: 'Visi',
};
export const LABEL_PENGATURAN: Record<string, string> = {
  company: 'Profil perusahaan',
  seo: 'Tampilan di Google',
  announcement: 'Pengumuman',
  show_normal_price: 'Harga coret',
  whatsapp_template: 'Pesan WhatsApp',
  whatsapp_template_en: 'Pesan WhatsApp (Inggris)',
  search_synonyms: 'Sinonim pencarian',
};
const LEWATI = new Set(['id', 'created_at', 'updated_at', 'price_updated_at']);

const label = (k: string) =>
  k.endsWith('_en') ? `${LABEL[k.slice(0, -3)] ?? k} (Inggris)` : (LABEL[k] ?? k);

function teks(k: string, v: unknown): string {
  if (v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) return '(kosong)';
  if (typeof v === 'boolean') return v ? 'Ya' : 'Tidak';
  if (typeof v === 'number' && k.includes('price')) return formatRupiah(v);
  if (Array.isArray(v)) return v.map((x) => teks('', x)).join(', ');
  if (typeof v === 'object') return Object.values(v).flat().filter(Boolean).join(' ');
  return String(v);
}

type Nilai = Record<string, unknown>;
const objek = (v: unknown): v is Nilai => typeof v === 'object' && v !== null && !Array.isArray(v);

export function perubahan(
  lama: Nilai | null,
  baru: Nilai | null,
): { label: string; lama: string; baru: string }[] {
  if (!lama || !baru) return [];
  return Object.keys(baru)
    .filter(
      (k) => !LEWATI.has(k) && k !== 'deleted_at' && JSON.stringify(lama[k]) !== JSON.stringify(baru[k]),
    )
    .flatMap((k) => {
      const [a, b] = [lama[k], baru[k]];
      // Pengaturan disimpan sebagai satu objek; yang ditampilkan hanya isian yang berubah.
      return objek(a) && objek(b)
        ? perubahan(a, b)
        : [{ label: label(k), lama: teks(k, a), baru: teks(k, b) }];
    });
}

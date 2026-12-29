import type { ReactNode } from 'react';
import type { z } from 'zod';
import { AREAS, CONCERNS, packageInput, promoJanggal, treatmentInput, variantInput } from '@ranata/shared';
import { duaBahasa, type Kolom, type Nilai } from '@/fitur/crud/kolom';

const skema = (z: z.ZodType) => z as z.ZodType<Nilai, Nilai>;

const HARGA: Kolom[] = [
  { nama: 'price', jenis: 'rupiah', label: 'Harga' },
  {
    nama: 'price_max',
    jenis: 'rupiah',
    label: 'Harga tertinggi',
    bantuan: 'Isi hanya kalau harganya berupa rentang.',
  },
  {
    nama: 'normal_price',
    jenis: 'rupiah',
    label: 'Harga normal',
    bantuan: 'Tidak tampil di situs selama pengaturan harga normal mati.',
  },
];
const UJUNG: Kolom[] = [
  { nama: 'areas', jenis: 'banyak', label: 'Area (untuk filter)', opsi: AREAS },
  { nama: 'concerns', jenis: 'banyak', label: 'Keluhan (untuk filter)', opsi: CONCERNS },
  ...duaBahasa({ nama: 'note', jenis: 'teks', label: 'Catatan untuk pengunjung' }),
  {
    nama: 'needs_review',
    jenis: 'paragraf',
    label: 'Perlu dicek',
    bantuan: 'Catatan internal. Kosongkan kalau harganya sudah dipastikan.',
  },
  { nama: 'is_published', jenis: 'terbit', label: 'Tampilkan di situs' },
];

export const FORM_VARIAN = {
  skema: skema(variantInput),
  awal: { includes: [], areas: [], concerns: [], is_published: true } satisfies Nilai,
  kolom: [
    {
      nama: 'label',
      jenis: 'teks',
      label: 'Area atau varian',
      bantuan:
        'Contoh: Ketiak, 3x, Kecil. Kosongkan kalau hanya ada satu harga. Situs Inggris menambahkan artinya sendiri, misalnya Ketiak (underarms).',
    },
    {
      nama: 'unit',
      jenis: 'teks',
      label: 'Satuan',
      bantuan: 'Contoh: cc, titik, benang. Kosongkan kalau per tindakan.',
    },
    ...HARGA,
    { nama: 'includes', jenis: 'baris', label: 'Sudah termasuk', bantuan: 'Satu baris untuk satu isi.' },
    ...UJUNG,
  ] satisfies Kolom[],
};

export const formTreatment = (kategori: Record<string, string>) => ({
  skema: skema(treatmentInput),
  awal: { is_published: true } satisfies Nilai,
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama treatment' },
    { nama: 'category_id', jenis: 'pilih', label: 'Kategori', opsi: kategori },
    ...duaBahasa({
      nama: 'description',
      jenis: 'paragraf',
      label: 'Penjelasan',
      bantuan: 'Boleh kosong. Hindari janji hasil.',
    }),
    {
      nama: 'is_published',
      jenis: 'terbit',
      label: 'Tampilkan di situs',
      bantuan: 'Berlaku untuk semua harga di treatment ini.',
    },
  ] satisfies Kolom[],
});

export const formPaket = (kategori: Record<string, string>) => ({
  skema: skema(packageInput),
  awal: { items: [], areas: [], concerns: [], is_published: true } satisfies Nilai,
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama paket' },
    { nama: 'category_id', jenis: 'pilih', label: 'Kategori', opsi: kategori },
    { nama: 'items', jenis: 'baris', label: 'Isi paket', bantuan: 'Satu baris untuk satu isi.' },
    ...HARGA,
    ...UJUNG,
  ] satisfies Kolom[],
});

export function peringatanPromo(v: Nilai): ReactNode {
  const { price, price_max, normal_price } = v;
  if (typeof price !== 'number' || typeof normal_price !== 'number') return null;
  return promoJanggal({ price, price_max: typeof price_max === 'number' ? price_max : null, normal_price })
    ? 'Harga ini sama dengan atau lebih mahal dari harga normal. Pastikan tidak salah ketik sebelum menyimpan.'
    : null;
}

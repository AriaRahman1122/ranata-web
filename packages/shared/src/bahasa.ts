import type { Sinonim } from './pencarian';

/** Situs publik tersedia dalam dua bahasa. Admin tetap berbahasa Indonesia. */
export type Bahasa = 'id' | 'en';

/**
 * Kolom `x_en` berisi versi Inggris dari `x`. Kosong berarti belum diterjemahkan, jadi teks
 * Indonesianya yang dipakai: lebih baik terbaca sebagian daripada hilang.
 */
export function isi<K extends string>(
  data: { readonly [P in K]: string | null } & { readonly [P in `${K}_en`]?: string | null },
  kunci: K,
  bahasa: Bahasa,
): string | null {
  const en = (data as Record<string, string | null | undefined>)[`${kunci}_en`];
  return (bahasa === 'en' && en) || data[kunci];
}

/**
 * Arti area dan ukuran di daftar harga. Nama aslinya tetap ditulis ("Bibir (lips)"), karena
 * itulah yang dikenal staf klinik saat pengunjung menyebutkannya.
 */
const ARTI: Record<string, string> = {
  batang: 'nose bridge',
  besar: 'large',
  bibir: 'lips',
  bokong: 'buttocks',
  cuping: 'nostrils',
  'cuping samping': 'sides of the nostrils',
  dagu: 'chin',
  dahi: 'forehead',
  flek: 'dark spots',
  hidung: 'nose',
  kaki: 'legs',
  kecil: 'small',
  ketiak: 'underarms',
  kewanitaan: 'intimate area',
  kumis: 'upper lip',
  leher: 'neck',
  mata: 'eyes',
  pelipis: 'temples',
  perut: 'abdomen',
  pipi: 'cheeks',
  punggung: 'back',
  rahang: 'jaw',
  'scar / bopeng': 'acne scars',
  sedang: 'medium',
  selangkangan: 'groin',
  tangan: 'arms',
  wajah: 'face',
};
export const denganArti = (label: string | null, bahasa: Bahasa) => {
  const arti = label && bahasa === 'en' ? ARTI[label.trim().toLowerCase()] : undefined;
  return arti ? `${label} (${arti})` : label;
};

const SATUAN: Record<string, string> = { titik: 'point', bagian: 'area', benang: 'thread' };
export const artiSatuan = (unit: string | null, bahasa: Bahasa) =>
  (unit && bahasa === 'en' && SATUAN[unit.toLowerCase()]) || unit;

const HARI: Record<string, string> = {
  senin: 'Monday',
  selasa: 'Tuesday',
  rabu: 'Wednesday',
  kamis: 'Thursday',
  jumat: 'Friday',
  sabtu: 'Saturday',
  minggu: 'Sunday',
};
/** Nama hari dalam bahasa Inggris, dipakai situs Inggris dan data terstruktur untuk Google. */
export const hariInggris = (hari: string) => HARI[hari.toLowerCase()] ?? hari;

/** Kata Inggris sehari-hari yang tidak tertulis di daftar harga. */
export const SINONIM_EN: Sinonim = [
  { kata: 'armpit', sinonim: ['underarms'] },
  { kata: 'pimple', sinonim: ['acne'] },
  { kata: 'pimples', sinonim: ['acne'] },
  { kata: 'pockmarks', sinonim: ['scar'] },
  { kata: 'waxing', sinonim: ['hair removal'] },
  { kata: 'mustache', sinonim: ['kumis'] },
  { kata: 'pigmentation', sinonim: ['spots', 'flek'] },
  { kata: 'melasma', sinonim: ['spots', 'flek'] },
  { kata: 'whitening', sinonim: ['brightening', 'whitening'] },
  { kata: 'tattoo removal', sinonim: ['tato'] },
  { kata: 'tattoo', sinonim: ['tato'] },
  { kata: 'thread lift', sinonim: ['benang'] },
  { kata: 'threads', sinonim: ['benang'] },
  { kata: 'nose job', sinonim: ['hidung', 'nose'] },
  { kata: 'belly', sinonim: ['abdomen'] },
  { kata: 'stomach', sinonim: ['abdomen'] },
  { kata: 'bikini', sinonim: ['kewanitaan', 'selangkangan'] },
  { kata: 'drip', sinonim: ['infus'] },
  { kata: 'iv drip', sinonim: ['infus'] },
  { kata: 'vitamin injection', sinonim: ['suntik vitamin'] },
  { kata: 'consultation', sinonim: ['konsultasi'] },
  { kata: 'doctor', sinonim: ['dokter'] },
  { kata: 'eyebrow', sinonim: ['alis'] },
];

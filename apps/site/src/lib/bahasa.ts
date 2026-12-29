import type { Bahasa } from '@ranata/shared';
import { u } from './url';

/** Alamat Inggris untuk ruas pertama. Yang tidak terdaftar (skincare, links) sama di dua bahasa. */
const RUTE_EN: Record<string, string> = {
  harga: 'prices',
  tentang: 'about',
  kontak: 'contact',
  'kebijakan-privasi': 'privacy-policy',
};
const RUTE_ID = Object.fromEntries(Object.entries(RUTE_EN).map(([id, en]) => [en, id]));
const tukar = (jalur: string, rute: Record<string, string>) =>
  jalur.replace(/^[^/#?]*/, (ruas) => rute[ruas] ?? ruas);

/** Semua tautan antarhalaman ditulis dengan alamat Indonesia, lalu diterjemahkan di sini. */
export const alamat = (bahasa: Bahasa, jalur = '') =>
  u(bahasa === 'en' ? `en/${tukar(jalur, RUTE_EN)}` : jalur);

/** Bahasa halaman dibaca dari alamatnya, sehingga komponen tidak perlu saling mengoper bahasa. */
export function halaman(url: URL) {
  const jalur = url.pathname.slice(u().length);
  const bahasa: Bahasa = /^en(\/|$)/.test(jalur) ? 'en' : 'id';
  return {
    bahasa,
    /** Teks Indonesia dan Inggris ditulis berdampingan, supaya tidak ada yang tertinggal saat diubah. */
    t: (id: string, en: string) => (bahasa === 'en' ? en : id),
    u: (tujuan = '') => alamat(bahasa, tujuan),
    /** Alamat halaman ini dalam versi Indonesia, dasar untuk tombol ganti bahasa dan hreflang. */
    jalurId: bahasa === 'en' ? tukar(jalur.replace(/^en\/?/, ''), RUTE_ID) : jalur,
  };
}

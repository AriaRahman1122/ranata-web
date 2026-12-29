import type { Bahasa } from './bahasa';

export interface Harga {
  price: number;
  price_max: number | null;
}

// Pembaca Inggris membaca "Rp100.000" sebagai seratus, jadi pemisah ribuannya mengikuti bahasa.
const angka = { id: new Intl.NumberFormat('id-ID'), en: new Intl.NumberFormat('en-US') };

export const formatRupiah = (n: number, bahasa: Bahasa = 'id') => `Rp${angka[bahasa].format(n)}`;

export const formatHarga = ({ price, price_max }: Harga, bahasa: Bahasa = 'id') =>
  price_max !== null && price_max > price
    ? // Spasi keras sebelum tanda hubung, supaya baris hanya bisa patah sesudahnya.
      `${formatRupiah(price, bahasa)}\u00a0- ${formatRupiah(price_max, bahasa)}`
    : formatRupiah(price, bahasa);

/** "cc" menjadi "per cc". Satuan yang sudah memuat angka ("25 unit") tetap memakai "per". */
export const formatSatuan = (unit: string | null) => (unit ? `per ${unit}` : null);

/** Rentang dijumlahkan sebagai rentang: batas bawah dengan batas bawah, atas dengan atas. */
export function jumlahkan(items: ReadonlyArray<Harga & { jumlah: number }>): Harga {
  const min = items.reduce((t, i) => t + i.price * i.jumlah, 0);
  const max = items.reduce((t, i) => t + (i.price_max ?? i.price) * i.jumlah, 0);
  return { price: min, price_max: max > min ? max : null };
}

export type UbahMassal = { mode: 'persen' | 'nominal'; nilai: number; pembulatan: number };

/** Hasil dibulatkan ke kelipatan terdekat dan tidak pernah di bawah nol. */
export function ubahHarga(harga: number, { mode, nilai, pembulatan }: UbahMassal): number {
  const mentah = mode === 'persen' ? harga * (1 + nilai / 100) : harga + nilai;
  const langkah = Math.max(1, pembulatan);
  return Math.max(0, Math.round(mentah / langkah) * langkah);
}

/** Promo yang tidak lebih murah dari harga normal hampir pasti salah ketik. */
export const promoJanggal = (h: Harga & { normal_price: number | null }) =>
  h.normal_price !== null && h.price >= h.normal_price;

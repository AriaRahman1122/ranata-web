export type Sinonim = ReadonlyArray<{ kata: string; sinonim: readonly string[] }>;

export const normalkan = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Jarak Damerau-Levenshtein (dengan huruf tertukar), berhenti begitu melewati batas. */
export function jarak(a: string, b: string, batas: number): number {
  if (Math.abs(a.length - b.length) > batas) return batas + 1;
  let lalu2: number[] = [];
  let lalu = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const kini = [i];
    let terkecil = i;
    for (let j = 1; j <= b.length; j++) {
      const biaya = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(lalu[j]! + 1, kini[j - 1]! + 1, lalu[j - 1]! + biaya);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, lalu2[j - 2]! + 1);
      }
      kini.push(d);
      terkecil = Math.min(terkecil, d);
    }
    if (terkecil > batas) return batas + 1;
    lalu2 = lalu;
    lalu = kini;
  }
  return lalu[b.length]!;
}

/** Kata pendek harus tepat, supaya "ipl" tidak dianggap sama dengan "lip". */
const toleransi = (n: number) => (n <= 4 ? 0 : n <= 7 ? 1 : 2);

const kataCocok = (cari: string, kata: string) =>
  kata.startsWith(cari) ||
  (cari.length >= 4 && kata.includes(cari)) ||
  (toleransi(cari.length) > 0 &&
    (jarak(cari, kata, toleransi(cari.length)) <= toleransi(cari.length) ||
      // "keloi" untuk awalan kata yang lebih panjang, saat orang belum selesai mengetik.
      (kata.length > cari.length && jarak(cari, kata.slice(0, cari.length), 1) <= 1)));

const semuaKataAda = (cari: string, teks: readonly string[]) =>
  cari.split(' ').every((c) => teks.some((t) => kataCocok(c, t)));

// Kata umum yang tidak membedakan treatment. "harga facial" harus berarti "facial".
const DIABAIKAN = new Set([
  'harga',
  'biaya',
  'berapa',
  'treatment',
  'untuk',
  'di',
  'dan',
  'yang',
  'price',
  'cost',
  'for',
  'and',
  'the',
  'of',
]);

/**
 * Menyiapkan satu kueri menjadi beberapa alternatif. Sinonim mengganti frasa, bukan
 * menambah kata, sehingga "bulu ketiak" mencari IPL ketiak dan bukan semua area ketiak.
 */
export function siapkanKueri(kueri: string, sinonim: Sinonim): string[] {
  const kata = normalkan(kueri)
    .split(' ')
    .filter((k) => k && !DIABAIKAN.has(k));
  const dasar = kata.join(' ');
  if (!dasar) return [];
  const hasil = new Set([dasar]);
  for (const s of sinonim) {
    const dari = normalkan(s.kata);
    const panjang = dari.split(' ').length;
    for (let i = 0; i + panjang <= kata.length; i++) {
      const potongan = kata.slice(i, i + panjang).join(' ');
      const batas = toleransi(dari.length);
      if (potongan !== dari && (batas === 0 || jarak(potongan, dari, batas) > batas)) continue;
      for (const ganti of s.sinonim) {
        hasil.add([...kata.slice(0, i), normalkan(ganti), ...kata.slice(i + panjang)].join(' ').trim());
      }
    }
  }
  return [...hasil];
}

export const cocok = (alternatif: readonly string[], teksNormal: string) => {
  if (alternatif.length === 0) return true;
  const teks = teksNormal.split(' ');
  return alternatif.some((a) => semuaKataAda(a, teks));
};

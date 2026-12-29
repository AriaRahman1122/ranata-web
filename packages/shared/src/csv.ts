import type { Harga } from './harga';

export const KOLOM_CSV = [
  'id',
  'jenis',
  'kategori_slug',
  'nama',
  'varian',
  'satuan',
  'harga',
  'harga_maks',
  'harga_normal',
] as const;

export interface BarisCsv extends Harga {
  id: string | null;
  table: 'treatment_variants' | 'packages';
  category_slug: string;
  name: string;
  label: string | null;
  unit: string | null;
  normal_price: number | null;
}
export interface GalatCsv {
  baris: number;
  pesan: string;
}

// Excel menjalankan sel yang diawali tanda ini sebagai rumus.
const aman = (s: string) => (/^[=+\-@\t]/.test(s) ? `'${s}` : s);
const kutip = (s: string) => (/[",;\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);

export function buatCsv(baris: readonly BarisCsv[]): string {
  const isi = baris.map((b) =>
    [
      b.id ?? '',
      b.table === 'packages' ? 'paket' : 'treatment',
      b.category_slug,
      b.name,
      b.label ?? '',
      b.unit ?? '',
      String(b.price),
      String(b.price_max ?? ''),
      String(b.normal_price ?? ''),
    ]
      .map((s) => kutip(aman(s)))
      .join(','),
  );
  // BOM membuat Excel membaca berkas sebagai UTF-8.
  return `\uFEFF${[KOLOM_CSV.join(','), ...isi].join('\r\n')}\r\n`;
}

/** Excel berbahasa Indonesia menyimpan CSV dengan titik koma, jadi pemisahnya dideteksi. */
export function uraiCsv(teks: string): string[][] {
  const t = teks.replace(/^\uFEFF/, '');
  const judul = t.slice(0, t.search(/\r?\n|$/));
  const pemisah = judul.split(';').length > judul.split(',').length ? ';' : ',';
  const hasil: string[][] = [];
  let sel = '';
  let baris: string[] = [];
  let dalamKutip = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (dalamKutip) {
      if (c === '"' && t[i + 1] === '"') {
        sel += '"';
        i++;
      } else if (c === '"') dalamKutip = false;
      else sel += c;
    } else if (c === '"') dalamKutip = true;
    else if (c === pemisah) {
      baris.push(sel);
      sel = '';
    } else if (c === '\n') {
      baris.push(sel);
      hasil.push(baris);
      sel = '';
      baris = [];
    } else if (c !== '\r') sel += c;
  }
  if (sel || baris.length > 0) hasil.push([...baris, sel]);
  return hasil;
}

/** Menerima "99000", "99.000", dan "Rp99.000". Null bila bukan harga utuh. */
export function bacaRupiah(s: string): number | null {
  const bersih = s
    .trim()
    .replace(/^rp\.?\s*/i, '')
    .replace(/\s/g, '');
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(bersih)) return null;
  const n = Number(bersih.replaceAll('.', ''));
  return n <= 2_000_000_000 ? n : null;
}

interface Acuan {
  idTreatment: ReadonlySet<string>;
  idPaket: ReadonlySet<string>;
  slugTreatment: ReadonlySet<string>;
}

export function periksaCsv(teks: string, acuan: Acuan) {
  const [judul, ...isi] = uraiCsv(teks);
  const galat: GalatCsv[] = [];
  const baris: BarisCsv[] = [];
  const kolom = (judul ?? []).map((k) => k.trim().toLowerCase());
  const kurang = KOLOM_CSV.filter((k) => !kolom.includes(k));
  if (kurang.length > 0) {
    galat.push({
      baris: 1,
      pesan: `Kolom ${kurang.join(', ')} tidak ada. Ekspor dulu dari sini, lalu ubah berkas hasil ekspornya.`,
    });
    return { baris, galat };
  }
  const idDipakai = new Set<string>();
  isi.forEach((sel, i) => {
    if (sel.every((s) => s.trim() === '')) return;
    const nomor = i + 2;
    const ambil = (k: (typeof KOLOM_CSV)[number]) =>
      (sel[kolom.indexOf(k)] ?? '').trim().replace(/^'(?=[=+\-@])/, '');
    const salah: string[] = [];
    const harga = (k: 'harga' | 'harga_maks' | 'harga_normal', wajib = false) => {
      const s = ambil(k);
      if (!s && !wajib) return null;
      const n = bacaRupiah(s);
      if (n === null) salah.push(`${k} "${s}" bukan angka rupiah`);
      return n;
    };
    const paket = ambil('jenis') === 'paket';
    const id = ambil('id') || null;
    const price = harga('harga', true);
    const price_max = harga('harga_maks');
    const normal_price = harga('harga_normal');
    if (price !== null && price_max !== null && price_max < price) {
      salah.push('harga_maks lebih kecil dari harga');
    }
    if (id) {
      if (!(paket ? acuan.idPaket : acuan.idTreatment).has(id)) {
        salah.push('id tidak ditemukan. Kosongkan id untuk menambah baris baru');
      } else if (idDipakai.has(id)) salah.push('id muncul lebih dari sekali');
      idDipakai.add(id);
    } else if (paket) {
      salah.push('paket baru ditambah lewat menu Paket, karena perlu isi paket');
    } else {
      if (!acuan.slugTreatment.has(ambil('kategori_slug'))) {
        salah.push(`kategori_slug "${ambil('kategori_slug')}" tidak ditemukan`);
      }
      if (ambil('nama').length < 2) salah.push('nama masih kosong');
    }
    if (salah.length > 0 || price === null) {
      galat.push({ baris: nomor, pesan: `${salah.join('; ')}.` });
      return;
    }
    baris.push({
      id,
      table: paket ? 'packages' : 'treatment_variants',
      category_slug: ambil('kategori_slug'),
      name: ambil('nama'),
      label: ambil('varian') || null,
      unit: ambil('satuan') || null,
      price,
      price_max,
      normal_price,
    });
  });
  return { baris, galat };
}

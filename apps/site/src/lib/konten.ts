import {
  artiSatuan,
  denganArti,
  publicContentSchema,
  type Bahasa,
  type LinkKind,
  type PublicCategory,
  type PublicContent,
} from '@ranata/shared';
import mentah from '../../../../data/snapshot.json';

// Skema ketat: kolom internal yang ikut terbawa membuat build gagal, bukan tayang.
export const konten = publicContentSchema.parse(mentah);

export interface BarisDatar {
  id: string;
  nama: string;
  kategori: PublicCategory;
  concerns: readonly string[];
  areas: readonly string[];
  price: number;
  price_max: number | null;
  unit: string | null;
}

export const namaLengkap = (nama: string, label: string | null) => (label ? `${nama}, ${label}` : nama);

/** Mengganti setiap `x` dengan `x_en` yang terisi. Yang kosong tetap memakai teks Indonesia. */
function inggriskan<T>(nilai: T): T {
  if (Array.isArray(nilai)) return nilai.map(inggriskan) as T;
  if (nilai === null || typeof nilai !== 'object') return nilai;
  const asal = nilai as Record<string, unknown>;
  return Object.fromEntries(Object.entries(asal).map(([k, v]) => [k, asal[`${k}_en`] || inggriskan(v)])) as T;
}

function terjemahkan(asal: PublicContent): PublicContent {
  const k = inggriskan(asal);
  for (const v of k.categories.flatMap((c) => c.treatments.flatMap((t) => t.variants))) {
    v.label = denganArti(v.label, 'en');
    v.unit = artiSatuan(v.unit, 'en');
  }
  return k;
}

function siapkan(k: PublicContent) {
  const semuaBaris: BarisDatar[] = k.categories.flatMap((kategori) => [
    ...kategori.treatments.flatMap((t) =>
      t.variants.map((v) => ({ ...v, nama: namaLengkap(t.name, v.label), kategori })),
    ),
    ...kategori.packages.map((p) => ({ ...p, nama: p.name, unit: null, kategori })),
  ]);
  const tautan = (key: string) => k.links.find((l) => l.key === key);
  const tautanJenis = (kind: LinkKind) => k.links.filter((l) => l.kind === kind);
  return {
    ...k,
    company: k.settings.company,
    /** Urutan pertama di admin adalah cabang utama. */
    cabang: k.branches[0]!,
    cabangLain: k.branches.slice(1),
    semuaBaris,
    barisKategori: (slug: string) => semuaBaris.filter((b) => b.kategori.slug === slug),
    tautan,
    tautanJenis,
    /** WA klinik dipakai di hampir semua ajakan. Kalau disembunyikan, pakai nomor WA terbit pertama. */
    waUtama: tautan('wa-klinik') ?? tautanJenis('whatsapp')[0],
  };
}

const SITUS = { id: siapkan(konten), en: siapkan(terjemahkan(konten)) };
export const situs = (bahasa: Bahasa) => SITUS[bahasa];

/** Dipakai daftar pilihan untuk memperbarui harga dan nama yang tersimpan sejak kunjungan sebelumnya. */
export const ringkas = (bahasa: Bahasa) =>
  new Response(
    JSON.stringify(
      Object.fromEntries(situs(bahasa).semuaBaris.map((b) => [b.id, [b.nama, b.price, b.price_max, b.unit]])),
    ),
  );

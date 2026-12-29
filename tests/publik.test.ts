import { beforeAll, describe, expect, it } from 'vitest';
import {
  bandingkan,
  cocok,
  normalkan,
  publicContentSchema,
  siapkanKueri,
  type PublicContent,
} from '@ranata/shared';
import { bacaSnapshot } from '../scripts/lib/snapshot';

/** Diuji terhadap snapshot yang benar-benar dipakai build, jadi bisa jalan di CI tanpa seed. */
let isi: PublicContent;
let teks: { nama: string; cari: string }[];
beforeAll(() => {
  isi = bacaSnapshot()!;
  teks = isi.categories.flatMap((k) => [
    ...k.treatments.flatMap((t) =>
      t.variants.map((v) => ({
        nama: `${t.name} ${v.label ?? ''}`.trim(),
        cari: normalkan([k.name, t.name, v.label, ...v.includes, ...v.areas, ...v.concerns].join(' ')),
      })),
    ),
    ...k.packages.map((p) => ({
      nama: p.name,
      cari: normalkan([k.name, p.name, ...p.items, ...p.areas, ...p.concerns].join(' ')),
    })),
  ]);
});
const cari = (q: string) => {
  const alt = siapkanKueri(q, isi.settings.search_synonyms);
  return teks.filter((t) => cocok(alt, t.cari)).map((t) => t.nama);
};

describe('pencarian', () => {
  it('memahami sinonim', () => {
    expect(cari('bopeng')).toContain('Dermapen Scar / Bopeng');
    const bulu = cari('bulu ketiak');
    expect(bulu).toContain('IPL Hair Removal Ketiak');
    expect(bulu.every((n) => n.includes('Hair Removal'))).toBe(true);
  });
  it('toleran salah ketik', () => {
    for (const q of ['dermapn', 'dremapen', 'dermapen']) expect(cari(q)).toContain('Dermapen Flek');
    expect(cari('fasial')).toContain('Facial Detox');
    expect(cari('bopeg')).toContain('Dermapen Scar / Bopeng');
  });
  it('tidak menyamakan kata pendek yang berbeda', () => {
    expect(cari('ipl').some((n) => n.includes('Lip Booster'))).toBe(false);
    expect(cari('xyzabc')).toEqual([]);
  });
  it('mengabaikan kata umum', () => {
    expect(cari('harga filler dagu')).toContain('Filler Dagu');
  });
});

describe('isi publik', () => {
  it('menolak kolom internal yang ikut terbawa', () => {
    const bocor = structuredClone(isi) as unknown as {
      categories: { treatments: { variants: Record<string, unknown>[] }[] }[];
    };
    bocor.categories[0]!.treatments[0]!.variants[0]!.needs_review = 'rahasia';
    expect(publicContentSchema.safeParse(bocor).success).toBe(false);
  });
  it('membandingkan draf dengan yang tayang', () => {
    expect(bandingkan(isi, isi)).toEqual([]);
    const draf = structuredClone(isi);
    const v = draf.categories[1]!.treatments[0]!.variants[0]!;
    v.price += 1000;
    draf.products.pop();
    const p = bandingkan(isi, draf);
    expect(p).toHaveLength(2);
    expect(p[0]).toMatchObject({ jenis: 'berubah', rincian: [{ label: 'Harga' }] });
    expect(p[1]!.jenis).toBe('hilang');
  });
});

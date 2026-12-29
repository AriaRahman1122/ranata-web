import { describe, expect, it } from 'vitest';
import {
  bacaRupiah,
  buatCsv,
  formatHarga,
  formatNomor,
  jumlahkan,
  linkInput,
  periksaCsv,
  promoJanggal,
  susunPesan,
  ubahHarga,
  uraiCsv,
  variantInput,
  waUrl,
} from '../src';

describe('harga', () => {
  it('menjumlahkan rentang sebagai rentang', () => {
    expect(
      jumlahkan([
        { price: 50_000, price_max: 100_000, jumlah: 3 },
        { price: 99_000, price_max: null, jumlah: 1 },
      ]),
    ).toEqual({ price: 249_000, price_max: 399_000 });
    expect(jumlahkan([{ price: 99_000, price_max: null, jumlah: 1 }]).price_max).toBeNull();
  });
  it('menulis harga dan rentang', () => {
    expect(formatHarga({ price: 99_000, price_max: null })).toBe('Rp99.000');
    expect(formatHarga({ price: 35_000, price_max: 50_000 })).toBe('Rp35.000\u00a0- Rp50.000');
  });
  it('mengubah massal dengan pembulatan dan tidak pernah negatif', () => {
    expect(ubahHarga(99_000, { mode: 'persen', nilai: 10, pembulatan: 1000 })).toBe(109_000);
    expect(ubahHarga(99_000, { mode: 'nominal', nilai: -200_000, pembulatan: 1 })).toBe(0);
  });
  it('mengenali promo yang tidak lebih murah', () => {
    expect(promoJanggal({ price: 3_250_000, price_max: null, normal_price: 3_000_000 })).toBe(true);
    expect(promoJanggal({ price: 99_000, price_max: null, normal_price: 200_000 })).toBe(false);
    expect(promoJanggal({ price: 99_000, price_max: null, normal_price: null })).toBe(false);
  });
  it('membaca rupiah hanya bila utuh', () => {
    expect(bacaRupiah('Rp99.000')).toBe(99_000);
    expect(bacaRupiah('1.250.000')).toBe(1_250_000);
    for (const s of ['99,5', '9.90', '-1000', 'gratis', '']) expect(bacaRupiah(s)).toBeNull();
  });
});

describe('WhatsApp', () => {
  it('menyusun pesan dengan jumlah, satuan, dan total', () => {
    const pesan = susunPesan('Halo\n{daftar}\nTotal {total}', [
      { id: 'a', nama: 'Filler, Dagu', unit: 'cc', price: 1_500_000, price_max: null, jumlah: 2 },
      { id: 'b', nama: 'Facial Detox', unit: null, price: 100_000, price_max: null, jumlah: 1 },
    ]);
    expect(pesan).toBe(
      'Halo\n1. Filler, Dagu x 2 cc (Rp1.500.000 per cc)\n2. Facial Detox (Rp100.000)\nTotal Rp3.100.000',
    );
    expect(waUrl('6281223556398', 'a & b')).toBe('https://wa.me/6281223556398?text=a%20%26%20b');
  });
  it('memformat nomor dan menolak nomor salah', () => {
    expect(formatNomor('6281223556398')).toBe('0812-2355-6398');
    const l = { key: 'wa', kind: 'whatsapp', label: 'WA', description: '', is_published: true };
    expect(linkInput.safeParse({ ...l, value: '6281223556398' }).success).toBe(true);
    for (const value of ['081223556398', '+6281223556398', '62812 2355', 'https://wa.me/62812'])
      expect(linkInput.safeParse({ ...l, value }).success).toBe(false);
  });
});

it('skema varian menolak rentang terbalik', () => {
  const v = { includes: [], areas: [], concerns: [], is_published: true, normal_price: null };
  expect(variantInput.safeParse({ ...v, price: 200, price_max: 100 }).success).toBe(false);
  expect(variantInput.safeParse({ ...v, price: 100, price_max: 100 }).success).toBe(true);
});

describe('CSV', () => {
  const b = {
    id: 'v1',
    table: 'treatment_variants' as const,
    category_slug: 'botox',
    name: 'Botox "Dahi", atas',
    label: '=1+1',
    unit: null,
    price: 100,
    price_max: null,
    normal_price: 200,
  };
  const acuan = { idTreatment: new Set(['v1']), idPaket: new Set(['p1']), slugTreatment: new Set(['botox']) };
  it('bolak-balik tanpa kehilangan data dan menjinakkan rumus', () => {
    const csv = buatCsv([b]);
    expect(csv).toContain("'=1+1");
    expect(periksaCsv(csv, acuan)).toEqual({ baris: [b], galat: [] });
  });
  it('membaca pemisah titik koma dari Excel Indonesia', () => {
    expect(uraiCsv('a;b\r\n"x;y";2')).toEqual([
      ['a', 'b'],
      ['x;y', '2'],
    ]);
  });
  it('melaporkan kesalahan per baris', () => {
    const judul = 'id,jenis,kategori_slug,nama,varian,satuan,harga,harga_maks,harga_normal';
    const r = periksaCsv(
      [
        judul,
        'v1,treatment,botox,Botox,,,abc,,',
        'x9,treatment,botox,Botox,,,100,,',
        ',treatment,salah,Baru,,,100,50,',
        ',paket,paket-x,Paket,,,100,,',
        ',treatment,botox,Botox Baru,Pipi,,99.000,,',
      ].join('\n'),
      acuan,
    );
    expect(r.galat.map((g) => g.baris)).toEqual([2, 3, 4, 5]);
    expect(r.baris).toHaveLength(1);
    expect(r.baris[0]).toMatchObject({ id: null, name: 'Botox Baru', price: 99_000 });
  });
});

/**
 * Mengambil gambar untuk Panduan admin dari admin yang berjalan di Supabase LOKAL.
 * Gambarnya ikut tayang di repo publik, jadi harga tersembunyi, harga normal, dan catatan internal
 * dibuang dulu dari database lokal. Setelah selesai: `npx supabase db reset && pnpm db:seed` di ranata-backend.
 *
 * Persiapan: npx supabase db reset && pnpm db:seed (di ranata-backend), lalu pnpm build && pnpm preview (terminal lain)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, type Locator, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import { format } from 'prettier';
import { klienSistem, wajib } from './lib/supabase';

const ADMIN = wajib('ADMIN_URL');
const FOLDER = 'apps/admin/src/fitur/panduan/gambar';
const SKALA = 1.5;
if (!/127\.0\.0\.1|localhost/.test(wajib('SUPABASE_URL'))) throw new Error('Hanya untuk Supabase lokal.');

const sql = (perintah: string) =>
  execFileSync(
    'docker',
    ['exec', 'supabase_db_ranata', 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtc', perintah],
    { encoding: 'utf8' },
  );
sql(`
  delete from public.categories where not is_published;
  delete from public.treatments where not is_published;
  delete from public.treatment_variants where not is_published;
  delete from public.packages where not is_published;
  update public.treatment_variants set normal_price = null, needs_review = null;
  update public.packages set normal_price = null, needs_review = null;
  update public.categories set internal_note = null;
  update public.treatment_variants set needs_review = 'Contoh catatan: cocokkan dengan price list terbaru.'
    where treatment_id in (select id from public.treatments where name in ('Facial Detox', 'Facial Basic Acne'));
  update public.treatment_variants set price = 100000
    where treatment_id in (select id from public.treatments where name = 'Facial Detox');
  update public.products set size_label = '10 g' where slug = 'day-cream';
  delete from public.faqs;
  insert into public.faqs (question, answer, deleted_at)
    values ('Apakah perlu membuat janji dulu?', 'Contoh jawaban yang dihapus.', now());
`);

const sistem = klienSistem();
const SANDI = 'Sandi-uji-2026';
async function orang(email: string, full_name: string, role: string) {
  const { data: ada } = await sistem.from('profiles').select('id').eq('email', email).maybeSingle();
  if (ada) return;
  const { data, error } = await sistem.auth.admin.createUser({ email, password: SANDI, email_confirm: true });
  if (error) throw error;
  await sistem.from('profiles').insert({ id: data.user.id, email, full_name, role });
}
await orang('owner@contoh.id', 'Owner Ranata', 'owner');
await orang('editor@contoh.id', 'Admin Klinik', 'editor');

const owner = createClient(wajib('SUPABASE_URL'), wajib('SUPABASE_ANON_KEY'), {
  auth: { persistSession: false },
});
await owner.auth.signInWithPassword({ email: 'owner@contoh.id', password: SANDI });
const { data: job, error } = await owner.rpc('request_publish');
if (error) throw error;
await sistem.rpc('set_publish_status', { p_job: job, p_status: 'tayang' });
sql('delete from public.audit_logs');
const { data: detox } = await owner.from('treatments').select('id').eq('name', 'Facial Detox').single();
await owner.from('treatment_variants').update({ price: 110_000 }).eq('treatment_id', detox!.id);
await owner.from('products').update({ size_label: '15 g' }).eq('slug', 'day-cream');

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' });
const konteks = await browser.newContext({
  viewport: { width: 1200, height: 760 },
  deviceScaleFactor: SKALA,
  reducedMotion: 'reduce',
  locale: 'id-ID',
  timezoneId: 'Asia/Jakarta',
});
const p = await konteks.newPage();
p.setDefaultTimeout(4000);
await p.goto(`${ADMIN}#/masuk`);
await p.getByLabel('Email').fill('owner@contoh.id');
await p.getByLabel('Kata sandi', { exact: true }).fill(SANDI);
await p.getByRole('button', { name: 'Masuk' }).click();
await p.getByRole('heading', { level: 1, name: /^Halo/ }).waitFor();

interface Potret {
  topik: string;
  jalur: string;
  siapkan?: (p: Page) => Promise<unknown>;
  /** Daerah yang dipotret. Bawaannya isi halaman tanpa menu kiri. */
  daerah?: (p: Page) => Locator;
  /** Beberapa locator berarti kotaknya membungkus semuanya. */
  tanda: Record<string, (p: Page) => Locator | Locator[]>;
}
const tombol = (nama: string | RegExp) => (p: Page) => p.getByRole('button', { name: nama }).first();
const isian = (label: string) => (p: Page) => {
  const i = p.getByRole('dialog').getByLabel(label, { exact: true });
  return [p.getByRole('dialog').getByText(label, { exact: true }).first(), i];
};
const kotak = (judul: string) => (p: Page) =>
  p.locator('section', { has: p.getByRole('heading', { name: judul, exact: true }) });
const barisPertama = (p: Page) => p.locator('main ul.divide-y > li').first();
const panel = (p: Page) => p.getByRole('dialog');
const bukaBaris = (nama: RegExp) => async (p: Page) => {
  await p.locator('main').getByRole('button', { name: nama }).first().click();
  await panel(p).waitFor();
};
const gulir = (label: string) => async (p: Page) => {
  await panel(p)
    .getByText(label, { exact: true })
    .first()
    .evaluate((e) => e.scrollIntoView({ block: 'start' }));
};

const POTRET: Potret[] = [
  {
    topik: 'mulai',
    jalur: '',
    siapkan: (p) => p.setViewportSize({ width: 1200, height: 1010 }),
    daerah: (p) => p.locator('body'),
    tanda: {
      menu: (p) => p.locator('aside nav'),
      draf: (p) => p.locator('header [aria-live]'),
      terbitkan: (p) => p.locator('header').getByRole('link', { name: 'Terbitkan' }),
      panduan: (p) => p.locator('header').getByRole('button', { name: 'Panduan' }),
      'panduan-halaman': tombol('Panduan halaman'),
      situs: (p) => p.locator('aside').getByRole('link', { name: 'Lihat situs' }),
    },
  },
  {
    topik: 'bahasa',
    jalur: 'produk',
    siapkan: bukaBaris(/^Facial Wash/),
    daerah: panel,
    tanda: {
      nama: isian('Nama produk'),
      indonesia: isian('Deskripsi'),
      inggris: isian('Deskripsi (Inggris)'),
    },
  },
  {
    topik: 'ringkasan',
    jalur: '',
    siapkan: (p) => p.setViewportSize({ width: 1200, height: 900 }),
    tanda: {
      draf: (p) =>
        p
          .getByRole('link', { name: 'Periksa & terbitkan' })
          .locator('xpath=ancestor::*[self::section or self::div][1]'),
      isi: (p) => [
        p.getByRole('heading', { name: 'Isi daftar harga' }),
        p.getByText('Harga perlu dicek', { exact: true }),
      ],
      cepat: (p) => [
        p.getByRole('heading', { name: 'Mau mengerjakan apa?' }),
        p.getByRole('link', { name: /^Ubah profil/ }),
        p.getByRole('link', { name: /^Ubah harga/ }),
      ],
      cek: (p) => [
        p.getByRole('heading', { name: 'Harga yang perlu dicek' }),
        p.getByText('Contoh catatan', { exact: false }).last(),
      ],
    },
  },
  {
    topik: 'terbitkan',
    jalur: 'terbitkan',
    tanda: {
      perubahan: (p) => p.locator('main ul.divide-y').first(),
      tab: (p) => [
        p.getByRole('tab', { name: 'Daftar harga' }),
        p.getByRole('tab', { name: 'Riwayat terbit' }),
      ],
      tombol: tombol('Terbitkan sekarang'),
    },
  },
  {
    topik: 'harga',
    jalur: 'harga',
    tanda: {
      cari: (p) => [p.getByLabel('Cari treatment'), p.getByLabel('Saring status')],
      harga: (p) => p.getByRole('textbox', { name: 'Harga Facial Basic Whitening', exact: true }),
      tampil: (p) => p.getByRole('switch', { name: /^Tampilkan Facial Basic Whitening/ }),
      baris: tombol('Menu Facial Basic Whitening'),
      tambah: tombol('Tambah treatment'),
      massal: tombol('Ubah massal'),
      csv: (p) => [tombol('Ekspor')(p), tombol('Impor')(p)],
    },
  },
  {
    topik: 'harga',
    jalur: 'harga',
    siapkan: async (p) => {
      await p.getByLabel('Cari treatment').fill('Botox');
      await p.getByText(/^\d+ dari 151 harga/).waitFor();
      await tombol('Ubah massal')(p).click();
      await panel(p).locator('#nilai-massal').fill('5');
    },
    daerah: panel,
    tanda: {
      'm-atur': (p) => [panel(p).getByText('Arah', { exact: true }), panel(p).getByLabel('Bulatkan ke')],
      'm-lihat': (p) => panel(p).getByRole('region', { name: 'Pratinjau harga baru' }),
    },
  },
  {
    topik: 'paket',
    jalur: 'paket',
    tanda: {
      tambah: tombol('Tambah paket'),
      baris: (p) => p.locator('main ul.divide-y > li').first().getByRole('button').first(),
      tampil: (p) => p.locator('main').getByRole('switch').first(),
    },
  },
  {
    topik: 'kategori',
    jalur: 'kategori',
    tanda: {
      baris: (p) => barisPertama(p).getByRole('button').first(),
      tampil: (p) => barisPertama(p).getByRole('switch'),
      menu: (p) => barisPertama(p).getByRole('button', { name: /^Menu/ }),
      tambah: tombol('Tambah kategori'),
    },
  },
  {
    topik: 'produk',
    jalur: 'produk',
    tanda: {
      baris: (p) => barisPertama(p).getByRole('button').first(),
      tampil: (p) => barisPertama(p).getByRole('switch'),
      tambah: tombol('Tambah produk'),
    },
  },
  {
    topik: 'produk',
    jalur: 'produk',
    siapkan: async (p) => {
      await bukaBaris(/^Facial Wash/)(p);
      await gulir('Tautan Shopee')(p);
      await panel(p).locator('img').first().waitFor();
    },
    daerah: panel,
    tanda: {
      'f-shopee': isian('Tautan Shopee'),
      'f-foto': (p) => [panel(p).locator('img').first(), panel(p).locator('input[type=file]')],
    },
  },
  {
    topik: 'tautan',
    jalur: 'tautan',
    tanda: {
      baris: (p) => barisPertama(p).getByRole('button').first(),
      uji: (p) => barisPertama(p).getByRole('link', { name: /Uji/ }),
      tampil: (p) => barisPertama(p).getByRole('switch'),
    },
  },
  {
    topik: 'profil',
    jalur: 'profil',
    tanda: {
      nama: (p) => [p.getByText('Nama resmi', { exact: true }), p.getByLabel('Nama resmi')],
      indonesia: (p) => [
        p.getByText('Tentang perusahaan', { exact: true }),
        p.getByLabel('Tentang perusahaan', { exact: true }),
      ],
      inggris: (p) => [
        p.getByText('Tentang perusahaan (Inggris)', { exact: true }),
        p.getByLabel('Tentang perusahaan (Inggris)'),
      ],
    },
  },
  {
    topik: 'lokasi',
    jalur: 'lokasi',
    siapkan: async (p) => {
      await bukaBaris(/^Ranata Aesthetic/)(p);
      await gulir('Latitude')(p);
    },
    daerah: panel,
    tanda: {
      'f-koordinat': (p) => [...isian('Latitude')(p), panel(p).getByLabel('Longitude')],
      'f-arah': isian('Cara datang'),
      'f-jam': (p) => panel(p).getByRole('group', { name: 'Jam buka' }),
    },
  },
  { topik: 'tim', jalur: 'tim', tanda: { tambah: tombol('Tambah anggota tim') } },
  { topik: 'galeri', jalur: 'galeri', tanda: { tambah: tombol('Tambah foto') } },
  { topik: 'faq', jalur: 'faq', tanda: { tambah: tombol('Tambah pertanyaan') } },
  {
    topik: 'pengaturan',
    jalur: 'pengaturan',
    siapkan: (p) => p.setViewportSize({ width: 1200, height: 1060 }),
    tanda: {
      pengumuman: kotak('Pengumuman'),
      coret: kotak('Harga normal (harga coret)'),
      wa: kotak('Pesan WhatsApp'),
    },
  },
  {
    topik: 'riwayat',
    jalur: 'riwayat',
    tanda: {
      saring: (p) => p.locator('main select').first(),
      baris: (p) => p.locator('main ul > li').first(),
      pulihkan: tombol(/^Pulihkan nilai lama/),
    },
  },
  {
    topik: 'langkah',
    jalur: 'langkah',
    tanda: {
      baris: (p) => barisPertama(p).getByRole('button').first(),
      tampil: (p) => barisPertama(p).getByRole('switch'),
      menu: (p) => barisPertama(p).getByRole('button', { name: /^Menu/ }),
      tambah: tombol('Tambah langkah'),
    },
  },
  {
    topik: 'keamanan',
    jalur: 'keamanan',
    tanda: {
      dua: tombol('Aktifkan'),
      sandi: (p) => p.getByRole('link', { name: 'Ganti kata sandi' }),
      semua: tombol('Keluar dari semua perangkat'),
    },
  },
  {
    topik: 'sampah',
    jalur: 'sampah',
    tanda: { pulihkan: tombol(/^Pulihkan/), permanen: tombol(/^Hapus permanen/) },
  },
  {
    topik: 'pengguna',
    jalur: 'pengguna',
    tanda: {
      undang: tombol('Undang pengguna'),
      peran: (p) => p.getByLabel('Peran Admin Klinik'),
      aktif: (p) => p.locator('label', { has: p.getByRole('switch', { name: /Admin Klinik/ }) }),
    },
  },
];

type Kotak = { x: number; y: number; width: number; height: number };
const gabung = (k: Kotak[]): Kotak => {
  const x = Math.min(...k.map((b) => b.x));
  const y = Math.min(...k.map((b) => b.y));
  return {
    x,
    y,
    width: Math.max(...k.map((b) => b.x + b.width)) - x,
    height: Math.max(...k.map((b) => b.y + b.height)) - y,
  };
};
const ukur = async (l: Locator) => {
  await l.waitFor();
  return (await l.boundingBox())!;
};

mkdirSync(FOLDER, { recursive: true });
for (const f of readdirSync(FOLDER)) rmSync(`${FOLDER}/${f}`);
const hasil: Record<string, unknown[]> = {};
const gagal: string[] = [];
for (const { topik, jalur, siapkan, daerah, tanda } of POTRET) {
  await p.setViewportSize({ width: 1200, height: 760 });
  await p.goto('about:blank');
  await p.goto(`${ADMIN}#/${jalur}`);
  await p.getByRole('heading', { level: 1 }).waitFor();
  await p.waitForLoadState('networkidle');
  await siapkan?.(p);
  await p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);

  const layar = p.viewportSize()!;
  const kotakTanda: [string, Kotak][] = [];
  for (const [id, cari] of Object.entries(tanda)) {
    const l = cari(p);
    try {
      kotakTanda.push([id, gabung(await Promise.all((Array.isArray(l) ? l : [l]).map(ukur)))]);
    } catch {
      gagal.push(`${topik}: ${id}`);
    }
  }
  const d = await ukur(daerah ? daerah(p) : p.locator('main'));
  const x = Math.max(0, d.x);
  // Bagian atas layar (menu dan Terbitkan) hanya relevan di gambar pertama.
  const y = Math.max(0, d.y);
  const clip = {
    x,
    y,
    width: Math.min(layar.width, d.x + d.width) - x,
    height: Math.min(layar.height, d.y + d.height) - y,
  };
  for (const [id, k] of kotakTanda) {
    if (k.y + 20 > clip.y + clip.height || k.y < clip.y) gagal.push(`${topik}: ${id} (di luar gambar)`);
  }
  const daftar = (hasil[topik] ??= []);
  const berkas = `${topik}-${daftar.length + 1}.webp`;
  await sharp(await p.screenshot({ clip }))
    .webp({ quality: 80 })
    .toFile(`${FOLDER}/${berkas}`);
  daftar.push({
    berkas,
    lebar: Math.round(clip.width),
    tinggi: Math.round(clip.height),
    tanda: kotakTanda.map(([id, k]) => ({
      id,
      x: Math.round(k.x - clip.x),
      y: Math.round(k.y - clip.y),
      w: Math.round(k.width),
      h: Math.round(Math.min(k.height, clip.y + clip.height - k.y - 5)),
    })),
  });
  console.log(berkas);
}
await browser.close();
writeFileSync(`${FOLDER}.json`, await format(JSON.stringify(hasil), { parser: 'json' }));
if (gagal.length > 0) {
  console.error(`Bagian ini tidak ditemukan di layar:\n${gagal.join('\n')}`);
  process.exit(1);
}

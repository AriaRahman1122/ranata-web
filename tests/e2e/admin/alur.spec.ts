/**
 * Alur nyata di Supabase lokal, dari undangan sampai tayang. Mengubah data lokal, jadi jangan
 * diarahkan ke proyek sungguhan. Persiapan ada di repo ranata-backend, docs/SETUP.md, bagian "Uji alur terbit".
 */
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { createClient } from '@supabase/supabase-js';
import { expect, test, type Browser, type Page } from '@playwright/test';

process.loadEnvFile('.env');
const URL_DB = process.env.SUPABASE_URL!;
if (!/127\.0\.0\.1|localhost/.test(URL_DB)) throw new Error('Uji ini hanya untuk Supabase lokal.');
const sistem = createClient(URL_DB, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const SANDI = 'Sandi-uji-2026';
const OWNER = 'uji-owner@ranata.test';
const EDITOR = 'uji-editor@ranata.test';

test.describe.configure({ mode: 'default' });
test.setTimeout(120_000);
let owner: Page;

const galat: string[] = [];
async function masuk(browser: Browser, email: string) {
  const p = await (
    await browser.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' })
  ).newPage();
  p.on('pageerror', (e) => galat.push(e.message));
  await p.goto('admin/#/masuk');
  await p.getByLabel('Email').fill(email);
  await p.getByLabel('Kata sandi', { exact: true }).fill(SANDI);
  await p.getByRole('button', { name: 'Masuk' }).click();
  await expect(p.getByRole('heading', { level: 1 })).toContainText('Halo');
  return p;
}
const buka = async (p: Page, jalur: string, judul: string) => {
  await p.goto(`admin/#/${jalur}`);
  await expect(p.getByRole('heading', { level: 1, name: judul })).toBeVisible();
};
async function ubahHarga(p: Page, nama: string, nilai: string) {
  await buka(p, 'harga', 'Treatment & harga');
  const sel = p.getByRole('textbox', { name: `Harga ${nama}`, exact: true });
  await sel.fill(nilai);
  await sel.press('Enter');
  await expect(p.getByText(`Harga ${nama} tersimpan sebagai draf.`).last()).toBeVisible();
}
async function terbitkan(p: Page) {
  await buka(p, 'terbitkan', 'Pratinjau & terbitkan');
  const { count } = await sistem.from('publish_jobs').select('*', { count: 'exact', head: true });
  await p.getByRole('button', { name: 'Terbitkan sekarang' }).click();
  await p.getByRole('alertdialog').getByRole('button', { name: 'Terbitkan' }).click();
  await expect
    .poll(
      async () => {
        const { data } = await sistem
          .from('publish_jobs')
          .select('status')
          .order('created_at')
          .range(count!, count!);
        return data?.[0]?.status as string | undefined;
      },
      { timeout: 90_000, intervals: [1000] },
    )
    .toBe('tayang');
}

test.beforeAll(async ({ browser }) => {
  const cari = (email: string) => sistem.from('profiles').select('id').eq('email', email).maybeSingle();
  const { data: editor } = await cari(EDITOR);
  if (editor) await sistem.auth.admin.deleteUser(editor.id as string);
  // Owner dipakai ulang, karena database menolak penghapusan owner terakhir.
  if (!(await cari(OWNER)).data) {
    const { data } = await sistem.auth.admin.createUser({
      email: OWNER,
      password: SANDI,
      email_confirm: true,
    });
    await sistem
      .from('profiles')
      .insert({ id: data.user!.id, email: OWNER, full_name: 'Uji Owner', role: 'owner' });
  }
  // Sisa uji yang terputus di tengah jalan.
  await sistem.from('products').delete().eq('name', 'Produk Uji');
  const { data: detox } = await sistem.from('treatments').select('id').eq('name', 'Facial Detox').single();
  await sistem.from('treatment_variants').update({ price: 100_000 }).eq('treatment_id', detox!.id);
  owner = await masuk(browser, OWNER);
});
test.afterAll(() => expect(galat).toEqual([]));

test('sandi salah ditolak dengan pesan yang jelas', async ({ page }) => {
  await page.goto('admin/#/masuk');
  await page.getByLabel('Email').fill(OWNER);
  await page.getByLabel('Kata sandi', { exact: true }).fill('salah-sekali-ini');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByRole('alert')).toContainText(/email atau kata sandi/i);
});

test('ubah harga, terbitkan, tayang di situs, lalu kembalikan', async ({ request }) => {
  const situs = async () => (await request.get('harga/facial/')).text();
  expect(await situs()).not.toContain('Rp123.456');
  await ubahHarga(owner, 'Facial Detox', '123456');
  expect(await situs(), 'draf belum boleh tayang').not.toContain('Rp123.456');
  await terbitkan(owner);
  expect(await situs()).toContain('Rp123.456');
  await expect(owner.getByText('Tayang', { exact: true }).first()).toBeVisible();

  await ubahHarga(owner, 'Facial Detox', '100000');
  await buka(owner, 'terbitkan', 'Pratinjau & terbitkan');
  await expect(owner.getByText(/Rp123\.456/)).toBeVisible();
  await terbitkan(owner);
  expect(await situs()).not.toContain('Rp123.456');
  expect(await situs()).toContain('Rp100.000');
});

test('teks Inggris diisi di admin dan hanya mengubah situs Inggris', async ({ request }) => {
  const situs = async (j: string) => (await request.get(j)).text();
  const { data: asli } = await sistem
    .from('products')
    .select('description_en')
    .eq('slug', 'facial-wash')
    .single();
  try {
    await buka(owner, 'produk', 'Produk');
    await owner.getByRole('button', { name: 'Menu Facial Wash' }).click();
    await owner.getByRole('menuitem', { name: 'Edit' }).click();
    const form = owner.getByRole('dialog');
    await expect(form.getByLabel('Nama produk (Inggris)')).toHaveCount(0);
    await form.getByLabel('Deskripsi (Inggris)').fill('An English description from the admin.');
    await form.getByRole('button', { name: 'Simpan' }).click();
    await expect(form).toBeHidden();
    await terbitkan(owner);
    expect(await situs('en/skincare/')).toContain('An English description from the admin.');
    expect(await situs('skincare/')).not.toContain('An English description from the admin.');
    expect(await situs('skincare/')).toContain('Sabun wajah untuk semua jenis kulit');
  } finally {
    await sistem.from('products').update(asli!).eq('slug', 'facial-wash');
  }
});

test('panduan: umum, per halaman, pencarian, dan setiap gambar', async () => {
  await buka(owner, 'harga', 'Treatment & harga');
  await owner.getByRole('button', { name: 'Panduan halaman' }).click();
  const d = owner.getByRole('dialog', { name: 'Panduan admin' });
  await expect(d.getByRole('heading', { level: 3, name: 'Treatment & harga' })).toBeVisible();
  await owner.keyboard.press('Escape');
  await expect(d).toBeHidden();

  await owner.getByRole('button', { name: 'Panduan', exact: true }).click();
  await expect(d.getByRole('heading', { level: 3, name: 'Mulai dari sini' })).toBeVisible();
  const daftar = d.getByRole('navigation', { name: 'Topik panduan' }).getByRole('button');
  await expect(daftar).toHaveCount(20);
  for (const topik of await daftar.all()) {
    const nama = await topik.innerText();
    await topik.click();
    const gambar = d.getByRole('article').getByRole('img', { name: /Tampilan/ });
    for (const g of await gambar.all()) {
      await expect.poll(() => g.evaluate((i: HTMLImageElement) => i.naturalWidth), nama).toBeGreaterThan(0);
    }
    const nomor = await d.locator('ol > li').evaluateAll((x) => x.map((e) => (e as HTMLLIElement).value));
    expect(nomor, nama).toEqual(nomor.map((_, i) => i + 1));
    expect(nomor.length, nama).toBeGreaterThan(0);
  }
  const { violations } = await new AxeBuilder({ page: owner }).include('[role=dialog]').analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await d.getByRole('searchbox', { name: 'Cari di panduan' }).fill('excel');
  await expect(daftar).toHaveCount(1);
  await daftar.click();
  await d.getByRole('link', { name: 'Buka halaman ini' }).click();
  await expect(d).toBeHidden();
  await expect(owner.getByRole('heading', { level: 1, name: 'Treatment & harga' })).toBeVisible();
});

test('riwayat mencatat perubahan harga', async () => {
  await buka(owner, 'riwayat', 'Riwayat perubahan');
  await expect(owner.getByText(/123\.456/).first()).toBeVisible();
});

test('ubah massal memperlihatkan pratinjau sebelum menyimpan', async () => {
  await buka(owner, 'harga', 'Treatment & harga');
  await owner.getByPlaceholder('Cari treatment').fill('Botox');
  await owner.getByRole('button', { name: 'Ubah massal' }).click();
  const d = owner.getByRole('dialog');
  await d.locator('#nilai-massal').fill('10');
  await expect(d.getByRole('listitem').first()).toBeVisible();
  // Tombol yang baru aktif masih memudar masuk; kontrasnya diukur setelah selesai.
  await d.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)));
  const axe = await new AxeBuilder({ page: owner }).include('[role=dialog]').analyze();
  expect(axe.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
  await d.getByRole('button', { name: 'Batal' }).click();
});

test('ekspor lalu impor CSV tanpa perubahan dan dengan baris rusak', async () => {
  await buka(owner, 'harga', 'Treatment & harga');
  await owner.getByPlaceholder('Cari treatment').fill('');
  const [unduhan] = await Promise.all([
    owner.waitForEvent('download'),
    owner.getByRole('button', { name: 'Ekspor', exact: true }).click(),
  ]);
  const csv = readFileSync(await unduhan.path(), 'utf8');
  await owner.getByRole('button', { name: 'Impor' }).click();
  const d = owner.getByRole('dialog');
  const pilih = (isi: string) =>
    d
      .locator('#berkas-csv')
      .setInputFiles({ name: 'harga.csv', mimeType: 'text/csv', buffer: Buffer.from(isi) });
  await pilih(csv);
  await expect(d.getByText('0 baris berubah, 172 baris sama.')).toBeVisible();
  await pilih(csv.replace(/100000/, 'seratus ribu'));
  await expect(d.getByRole('alert')).toContainText('baris bermasalah');
  await expect(d.getByRole('button', { name: /^Simpan/ })).toBeDisabled();
  await d.getByRole('button', { name: 'Batal' }).click();
});

test('unggah foto produk, hapus ke Sampah, lalu pulihkan', async () => {
  await buka(owner, 'produk', 'Produk');
  await owner.getByRole('button', { name: 'Menu Facial Wash' }).click();
  await owner.getByRole('menuitem', { name: 'Duplikat' }).click();
  const form = owner.getByRole('dialog');
  await form.getByLabel(/^Nama/).fill('Produk Uji');
  await form.locator('input[type=file]').setInputFiles('apps/site/src/media/bawaan/facial-wash.jpg');
  await expect(form.getByText('Mengompres dan mengunggah...')).toBeHidden({ timeout: 20_000 });
  await expect(form.getByRole('alert')).toHaveCount(0);
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(form).toBeHidden();
  const { data } = await sistem.from('products').select('image_path').eq('name', 'Produk Uji').single();
  expect(data!.image_path).toMatch(/^produk\/.+\.webp$/);

  await owner.getByRole('button', { name: 'Menu Produk Uji' }).click();
  await owner.getByRole('menuitem', { name: 'Hapus' }).click();
  await owner.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click();
  await buka(owner, 'sampah', 'Sampah');
  await owner.getByRole('button', { name: 'Pulihkan Produk Uji' }).click();
  await buka(owner, 'produk', 'Produk');
  await expect(owner.getByRole('button', { name: 'Menu Produk Uji' })).toBeVisible();
  await owner.getByRole('button', { name: 'Menu Produk Uji' }).click();
  await owner.getByRole('menuitem', { name: 'Hapus' }).click();
  await owner.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click();
  await buka(owner, 'sampah', 'Sampah');
  await owner.getByRole('button', { name: 'Hapus permanen Produk Uji' }).click();
  await owner.getByRole('alertdialog').getByRole('button', { name: 'Hapus permanen' }).click();
  await expect(owner.getByText('Produk Uji', { exact: true })).toBeHidden();
});

test('owner mengundang editor; editor tidak bisa mengatur pengguna', async ({ browser }) => {
  await buka(owner, 'pengguna', 'Pengguna');
  await owner.getByRole('button', { name: 'Undang pengguna' }).click();
  const form = owner.getByRole('dialog');
  await form.getByLabel('Nama').fill('Uji Editor');
  await form.getByLabel('Email').fill(EDITOR);
  await form.getByRole('button', { name: 'Kirim undangan' }).click();
  await expect(owner.getByText(`Undangan dikirim ke ${EDITOR}.`)).toBeVisible();

  const cari = `http://127.0.0.1:54324/api/v1/search?query=${encodeURIComponent(`to:${EDITOR}`)}`;
  const { messages } = (await (await fetch(cari)).json()) as { messages: { ID: string; Subject: string }[] };
  expect(messages[0]!.Subject).toBe('Undangan admin situs Ranata');
  const surat = (await (await fetch(`http://127.0.0.1:54324/api/v1/message/${messages[0]!.ID}`)).json()) as {
    HTML: string;
  };
  const p = await (await browser.newContext()).newPage();
  await p.goto(/href="([^"]+)"/.exec(surat.HTML)![1]!.replaceAll('&amp;', '&'));
  await p.getByLabel('Kata sandi baru').fill(SANDI);
  await p.getByLabel('Ulangi kata sandi').fill(SANDI);
  await p.getByRole('button', { name: 'Simpan kata sandi' }).click();
  await expect(p.getByRole('heading', { level: 1 })).toContainText('Halo');
  await expect(p.getByRole('link', { name: 'Pengguna' })).toHaveCount(0);

  const editor = createClient(URL_DB, process.env.SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const { data: s } = await editor.auth.signInWithPassword({ email: EDITOR, password: SANDI });
  await editor.from('profiles').update({ role: 'owner' }).eq('id', s.user!.id);
  const { data } = await sistem.from('profiles').select('role').eq('email', EDITOR).single();
  expect(data!.role).toBe('editor');

  // Akses dicabut: sesi yang masih terbuka pun langsung kehilangan hak menulis.
  await owner.getByRole('switch', { name: /Uji Editor/ }).click();
  await expect(owner.getByText('Akses Uji Editor diperbarui.')).toBeVisible();
  const { data: ubah } = await editor.from('products').update({ size: 'x' }).neq('name', '').select();
  expect(ubah ?? []).toEqual([]);
});

test('perubahan yang belum disimpan tidak hilang diam-diam', async () => {
  await buka(owner, 'profil', 'Profil perusahaan');
  await owner.getByLabel('Keterangan singkat', { exact: true }).fill('Diketik tapi belum disimpan');
  await owner.getByRole('link', { name: 'Ringkasan' }).click();
  await expect(owner.getByRole('alertdialog')).toBeVisible();
  await expect(owner.getByLabel('Keterangan singkat', { exact: true })).toHaveValue(
    'Diketik tapi belum disimpan',
  );
});

test('setiap halaman admin lolos axe dan tidak meluber di HP dan desktop', async () => {
  owner.on('dialog', (d) => void d.accept());
  await owner.reload();
  const jalur = [
    '',
    'harga',
    'paket',
    'kategori',
    'produk',
    'tautan',
    'profil',
    'lokasi',
    'tim',
    'galeri',
    'faq',
    'terbitkan',
    'pengaturan',
    'riwayat',
    'sampah',
    'pengguna',
    'langkah',
    'keamanan',
  ];
  const masalah: string[] = [];
  for (const width of [360, 1280]) {
    await owner.setViewportSize({ width, height: 860 });
    for (const j of jalur) {
      await owner.goto(`admin/#/${j}`);
      await owner.getByRole('heading', { level: 1 }).waitFor();
      await owner.waitForLoadState('networkidle');
      if (await owner.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        masalah.push(`${width} ${j} meluber`);
      const { violations } = await new AxeBuilder({ page: owner }).analyze();
      masalah.push(...violations.map((v) => `${width} ${j} ${v.id} ${v.nodes[0]!.target.join(' ')}`));
    }
  }
  expect(masalah).toEqual([]);
});

/** Kode TOTP (RFC 6238) dari kunci base32, seperti yang dihitung aplikasi autentikator. */
function kodeTotp(rahasia: string, geser = 0) {
  const bit = [...rahasia.replace(/=+$/, '')]
    .map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  const kunci = Buffer.from((bit.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const waktu = Buffer.alloc(8);
  waktu.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + geser));
  const h = createHmac('sha1', kunci).update(waktu).digest();
  const o = h[19]! & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

test('verifikasi dua langkah menahan orang yang hanya tahu kata sandi', async ({ browser }) => {
  await buka(owner, 'keamanan', 'Keamanan akun');
  await owner.getByRole('button', { name: 'Aktifkan' }).click();
  await expect(owner.getByAltText('Kode QR untuk aplikasi autentikator')).toBeVisible();
  const rahasia = (await owner.locator('code').textContent())!;
  await owner.getByLabel('Kode 6 angka').fill(kodeTotp(rahasia));
  await owner.getByRole('button', { name: 'Aktifkan sekarang' }).click();
  await expect(owner.getByRole('heading', { name: 'Verifikasi dua langkah aktif' })).toBeVisible();

  // Lewat API langsung, tanpa admin: kata sandi saja tidak membuka data.
  const penyusup = createClient(URL_DB, process.env.SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  expect((await penyusup.auth.signInWithPassword({ email: OWNER, password: SANDI })).error).toBeNull();
  expect((await penyusup.from('categories').select('id')).data).toEqual([]);
  expect((await penyusup.rpc('request_publish')).error).not.toBeNull();

  const p = await (await browser.newContext()).newPage();
  await p.goto('admin/#/masuk');
  await p.getByLabel('Email').fill(OWNER);
  await p.getByLabel('Kata sandi', { exact: true }).fill(SANDI);
  await p.getByRole('button', { name: 'Masuk' }).click();
  await expect(p.getByRole('heading', { name: 'Verifikasi dua langkah' })).toBeVisible();
  await p.getByLabel('Kode 6 angka').fill('000000');
  await p.getByRole('button', { name: 'Lanjutkan' }).click();
  await expect(p.getByRole('alert')).toContainText('Kodenya salah');
  await p.getByLabel('Kode 6 angka').fill(kodeTotp(rahasia, 1));
  await p.getByRole('button', { name: 'Lanjutkan' }).click();
  await expect(p.getByRole('heading', { level: 1 })).toContainText('Halo');

  await owner.getByRole('button', { name: 'Matikan' }).click();
  await owner.getByRole('alertdialog').getByRole('button', { name: 'Matikan' }).click();
  await expect(owner.getByRole('heading', { name: 'Verifikasi dua langkah belum aktif' })).toBeVisible();
});

test('admin menolak dibuka di dalam halaman lain', async ({ page }) => {
  await page.route('**/jebakan', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<iframe src="/admin/" title="bingkai"></iframe>' }),
  );
  await page.goto('jebakan');
  await expect(page.frameLocator('iframe').locator('body')).toContainText('tidak bisa dibuka');
});

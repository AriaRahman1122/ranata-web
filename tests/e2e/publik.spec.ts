import { expect, test } from '@playwright/test';

const HP = { viewport: { width: 390, height: 780 } };

test.describe('pencarian harga di HP', () => {
  test.use(HP);
  test('dari beranda sampai WhatsApp klinik', async ({ page }) => {
    await page.goto('');
    await page.getByRole('searchbox', { name: 'Treatment atau keluhan' }).fill('bopeng');
    await page.getByRole('button', { name: 'Cari harga' }).click();
    await expect(page).toHaveURL(/harga\/\?q=bopeng/);
    await expect(page.getByRole('status')).toHaveText(/harga cocok/);
    await page.getByRole('checkbox', { name: /Scar \/ Bopeng.*499\.000/ }).check();

    const cari = page.getByRole('searchbox', { name: 'Cari treatment atau keluhan' });
    await cari.fill('inject acne');
    await page.getByRole('checkbox', { name: /Inject Acne/ }).check();
    await expect(page.locator('#ringkasan')).toContainText('2 treatment dipilih');
    await page.getByRole('button', { name: 'Lihat pilihan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Pilihan kamu' });
    await dialog.getByRole('button', { name: 'Tambah jumlah Inject Acne' }).click();
    await expect(dialog.locator('[data-total-dialog]')).toHaveText('Rp599.000\u00a0- Rp699.000');

    const url = new URL(
      (await dialog.getByRole('link', { name: 'Kirim ke WhatsApp klinik' }).getAttribute('href'))!,
    );
    expect(url.origin + url.pathname).toBe('https://wa.me/6281223556398');
    expect(url.searchParams.get('text')).toContain('1. Dermapen, Scar / Bopeng (Rp499.000)');
    expect(url.searchParams.get('text')).toContain('2. Inject Acne x 2 titik');

    await page.reload();
    await expect(page.locator('#ringkasan')).toContainText('2 treatment dipilih');
  });

  test('sinonim, salah ketik, filter, dan hasil kosong', async ({ page }) => {
    await page.goto('harga/');
    const cari = page.getByRole('searchbox');
    const tampil = page.locator('[data-baris]:visible');
    await cari.fill('bulu ketiak');
    await expect(tampil).toHaveCount(5);
    await cari.fill('dremapen');
    await expect(page.locator('[data-kategori="Dermapen"]')).toBeVisible();
    await cari.fill('');
    await page.getByRole('combobox', { name: 'Area' }).selectOption('ketiak');
    await page.getByRole('combobox', { name: 'Keluhan' }).selectOption('bulu');
    await expect(tampil).toHaveCount(5);
    await cari.fill('sulap');
    await expect(page.getByRole('heading', { name: 'Belum ada yang cocok' })).toBeVisible();
    await page.getByRole('button', { name: 'Tampilkan semua harga' }).click();
    await expect(tampil).toHaveCount(151);
  });

  test('bilah bawah tidak menutupi akhir halaman', async ({ page }) => {
    await page.goto('harga/facial/');
    await page.getByRole('checkbox').first().check();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    const batas = await page.locator('#ringkasan').boundingBox();
    const akhir = await page.locator('footer .hukum').boundingBox();
    expect(akhir!.y + akhir!.height).toBeLessThanOrEqual(batas!.y);
  });
});

test('pilihan lama diperbarui ke harga sekarang', async ({ page }) => {
  await page.goto('harga/facial/');
  const id = await page.getByRole('checkbox', { name: /Facial Detox/ }).getAttribute('data-pilih');
  await page.evaluate((id) => {
    const item = (id: string) => ({ id, nama: 'Lama', unit: null, price: 1, price_max: null, jumlah: 1 });
    localStorage.setItem(
      'ranata-pilihan',
      JSON.stringify({ versi: 'dulu', items: [item(id!), item('sudah-ditarik')] }),
    );
  }, id);
  await page.goto('skincare/');
  await expect(page.locator('#ringkasan')).toContainText('1 treatment dipilih');
  await expect(page.locator('#ringkasan')).toContainText('Rp100.000');
});

test('peta baru dimuat setelah ditekan', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (r) => new URL(r.url()).hostname.includes('google') && google.push(r.url()));
  await page.goto('kontak/');
  await page.waitForLoadState('networkidle');
  expect(google).toEqual([]);
  await page.getByRole('button', { name: 'Tampilkan peta' }).click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /-7\.211794,107\.9060613/);
});

test('tautan keluar persis sesuai data brief', async ({ page }) => {
  const semua = new Set<string>();
  for (const h of ['', 'skincare/', 'kontak/', 'links/']) {
    await page.goto(h);
    for (const a of await page
      .locator('a[href^="http"]:not(dialog a)')
      .evaluateAll((x) => x.map((e) => (e as HTMLAnchorElement).href)))
      semua.add(a);
  }
  const harus = [
    'https://wa.me/6281223556398',
    'https://wa.me/628212763557',
    'https://wa.me/6285257634726',
    'https://www.instagram.com/ranata_aesthetic/',
    'https://www.instagram.com/ranataaesthetic/',
    'https://www.instagram.com/ranata_skincare.ofc/',
    'https://www.tiktok.com/@ranataaesthetic',
    'https://www.tiktok.com/@nanaeyelashbeauty',
    'https://s.shopee.co.id/1BLYc8knrM',
    'https://forms.gle/Ydz1uSbn87bSNeLr6',
    ...[
      '5LB7inI6Fw',
      'BT1ZLdvRT',
      '9zwxHVMbhd',
      '4LIaX8cQl7',
      '6VN57JuGpY',
      'gPIAXAbGD',
      '904Q63Kdca',
      '6VN57PEO2l',
      'BV0WZ526K',
    ].map((k) => `https://s.shopee.co.id/${k}`),
    'https://www.google.com/maps/dir/?api=1&destination=-7.211794,107.9060613',
  ];
  for (const h of harus) expect([...semua], h).toContain(h);
  const lain = [...semua].filter(
    (s) => !harus.includes(s) && !s.startsWith('https://www.google.com/maps/search/?api=1&query=Ranata'),
  );
  expect(lain).toEqual([]);
});

test('kata tidak menempel di sekitar tanggal harga', async ({ page }) => {
  await page.goto('harga/');
  await expect(page.locator('p:has(> time)')).toHaveText(/diperbarui \S+ \d{4}\. Harga/);
  await page.goto('en/prices/');
  await expect(page.locator('p:has(> time)')).toHaveText(/updated \S+ \d{4}\. Prices/);
});

test('SEO: judul dan deskripsi unik, canonical, JSON-LD', async ({ page, request }) => {
  const indeks = await (await request.get('sitemap-0.xml')).text();
  const alamat = [...indeks.matchAll(/<loc>([^<]+)</g)].map((m) => new URL(m[1]!).pathname);
  expect(alamat).toHaveLength(68);
  const judul = new Set<string>();
  const deskripsi = new Set<string>();
  for (const a of alamat) {
    const html = await (await request.get(a)).text();
    judul.add(/<title>([^<]+)/.exec(html)![1]!);
    const d = /name="description" content="([^"]+)/.exec(html)![1]!;
    expect(d.length, a).toBeLessThanOrEqual(200);
    deskripsi.add(d);
    expect(new URL(/rel="canonical" href="([^"]+)/.exec(html)![1]!).pathname).toBe(a);
  }
  expect(judul.size).toBe(alamat.length);
  expect(deskripsi.size).toBe(alamat.length);
  await page.goto('');
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as Record<
    string,
    unknown
  >;
  expect(ld['@type']).toBe('MedicalBusiness');
  expect(ld).not.toHaveProperty('openingHoursSpecification');
  expect(ld).not.toHaveProperty('aggregateRating');
});

test('halaman tetap berguna tanpa JavaScript', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ javaScriptEnabled: false });
  const p = await c.newPage();
  await p.goto(`${baseURL}harga/`);
  await expect(p.locator('[data-baris]')).toHaveCount(151);
  await c.close();
});

test('hero tidak menyebut alamat, lokasi disebut cabang utama', async ({ page }) => {
  for (const [jalur, label] of [
    ['', 'Cabang utama di'],
    ['en/', 'Main branch at'],
  ] as const) {
    await page.goto(jalur);
    await expect(page.locator('.pembuka')).not.toContainText(/Mandalagiri|Garut|Jalan/);
    await expect(page.locator('.lokasi h2')).toHaveText(new RegExp(`^\\s*${label} Jl\\. Mandalagiri`));
  }
});

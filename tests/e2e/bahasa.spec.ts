import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { PublicContent } from '@ranata/shared';

const konten = JSON.parse(readFileSync('data/snapshot.json', 'utf8')) as PublicContent;
const PASANGAN = [
  ['', 'en/'],
  ['harga/', 'en/prices/'],
  ['harga/pico-laser/', 'en/prices/pico-laser/'],
  ['skincare/', 'en/skincare/'],
  ['tentang/', 'en/about/'],
  ['kontak/', 'en/contact/'],
  ['links/', 'en/links/'],
  ['kebijakan-privasi/', 'en/privacy-policy/'],
] as const;

for (const [id, en] of PASANGAN) {
  test(`/${id} dan /${en} saling menunjuk`, async ({ page, baseURL }) => {
    const alamat = (j: string) => new URL(j, baseURL).pathname;
    for (const [kini, lain, kode] of [
      [id, en, 'en'],
      [en, id, 'id'],
    ] as const) {
      await page.goto(kini);
      await expect(page.locator('html')).toHaveAttribute('lang', kode === 'en' ? 'id' : 'en');
      const href = await page.locator(`link[hreflang=${kode}]`).getAttribute('href');
      expect(new URL(href!).pathname).toBe(alamat(lain));
      await page.locator(`a[data-bahasa][hreflang=${kode}]`).click();
      await expect(page).toHaveURL(new URL(lain, baseURL).href);
    }
  });

  test(`/${en} tidak menyisakan kalimat Indonesia`, async ({ page }) => {
    await page.goto(en);
    // Nama asli memang tidak diterjemahkan, jadi dikeluarkan dulu sebelum mencari sisa kata Indonesia.
    const nama = konten.categories.flatMap((k) => [
      k.name,
      ...k.treatments.flatMap((t) => [t.name, ...t.variants.flatMap((v) => [v.label ?? '', ...v.includes])]),
      ...k.packages.flatMap((p) => [p.name, ...p.items]),
    ]);
    let teks = await page.evaluate(() => {
      const atribut = [...document.querySelectorAll('[aria-label], [placeholder], [alt]')].map((e) =>
        ['aria-label', 'placeholder', 'alt'].map((a) => e.getAttribute(a) ?? '').join(' '),
      );
      const meta = document.querySelector('meta[name=description]')?.getAttribute('content');
      const isi = document.body.cloneNode(true) as HTMLElement;
      isi.querySelectorAll('script, style, template').forEach((e) => e.remove());
      return [document.title, meta, isi.textContent, ...atribut].join(' ').replace(/\s+/g, ' ');
    });
    for (const n of [...new Set(nama)].sort((a, b) => b.length - a.length))
      if (n) teks = teks.replaceAll(n, ' ');
    const sisa = teks.match(
      /\b(dan|yang|untuk|harga|kamu|lihat|dengan|dari|atau|tidak|bisa|klinik|produk|lokasi|tanya|pilihan|kirim|buka|semua|perawatan|kulit|sudah|setelah|dokter|keluhan|membantu|krim|per titik|per benang)\b/gi,
    );
    expect(sisa ?? []).toEqual([]);
  });
}

test('nama produk dan treatment tetap asli di versi Inggris', async ({ page }) => {
  await page.goto('en/skincare/');
  for (const p of konten.products) {
    await expect(page.getByRole('heading', { name: p.name, exact: true })).toBeVisible();
    await expect(page.getByText(p.description_en!, { exact: true })).toBeVisible();
  }
  await page.goto('en/prices/');
  for (const k of konten.categories) {
    await expect(page.getByRole('heading', { level: 2, name: k.name, exact: true })).toBeVisible();
  }
});

test('pilihan, pencarian, dan pesan WhatsApp mengikuti bahasa', async ({ page }) => {
  await page.goto('en/prices/?q=armpit');
  const tampil = page.locator('[data-baris]:visible');
  await expect(page.getByRole('status')).toHaveText(/matching prices/);
  expect(await tampil.count()).toBeGreaterThan(0);
  await page.getByRole('searchbox').fill('acne scars');
  await page.getByRole('checkbox', { name: /Scar \/ Bopeng \(acne scars\).*Rp499,000/ }).check();
  await expect(page.locator('#ringkasan')).toContainText('1 treatment selected');

  await page.getByRole('button', { name: 'View selection' }).click();
  const tujuan = page.getByRole('link', { name: 'Send to the clinic on WhatsApp' });
  const pesan = new URL((await tujuan.getAttribute('href'))!).searchParams.get('text');
  expect(pesan).toContain('Hello Ranata admin');
  expect(pesan).toContain('1. Dermapen, Scar / Bopeng (acne scars) (Rp499,000)');
  await page.getByRole('button', { name: 'Close the selection' }).click();

  // Pencarian dan pilihan ikut terbawa saat ganti bahasa, dengan nama dan format harga setempat.
  await page.locator('a[data-bahasa][hreflang=id]').click();
  await expect(page).toHaveURL(/\/harga\/\?q=acne\+scars/);
  await expect(page.locator('#ringkasan')).toContainText('1 treatment dipilih');
  await expect(page.locator('#ringkasan')).toContainText('Rp499.000');
  await page.getByRole('button', { name: 'Lihat pilihan' }).click();
  await expect(page.locator('#daftar-pilihan .nama')).toHaveText('Dermapen, Scar / Bopeng');
});

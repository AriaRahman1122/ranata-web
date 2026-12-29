import { expect, test } from '@playwright/test';

test('sapaan tampil sekali, tidak menahan ketukan, lalu hilang', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('html')).toHaveClass(/intro/);
  await expect(page.locator('.tirai')).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('.tirai')).toBeHidden({ timeout: 4000 });
  await page.goto('harga/');
  await expect(page.locator('html')).not.toHaveClass(/intro/);
});

test.describe('gerak dikurangi', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('tidak ada sapaan', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('html')).not.toHaveClass(/intro/);
    await expect(page.locator('.tirai')).toBeHidden();
  });
});

test('setiap kategori bergambar dan langkahnya berurutan', async ({ page }) => {
  await page.goto('harga/');
  const n = await page.locator('[data-kategori]').count();
  await expect(page.locator('[data-kategori] .kop img')).toHaveCount(n);
  const facial = page.locator('#facial');
  await facial.getByText('10 langkah Facial Basic').click();
  await expect(facial.locator('details').first().getByRole('listitem')).toHaveCount(10);
  await page.goto('en/prices/facial/');
  await expect(page.getByText('Facial Basic in 10 steps')).toBeVisible();
});

test('kartu produk bereaksi saat disentuh kursor', async ({ page }) => {
  await page.goto('skincare/');
  const kartu = page.locator('[data-kartu]').first();
  await kartu.hover();
  await expect(kartu.locator('.foto')).toHaveCSS('border-color', 'rgb(111, 71, 34)');
  await expect(kartu.locator('img')).toHaveCSS('scale', '1.07');
});

test('semua gambar dimuat sebelum dicetak, dan langkah terbuka di cetakan', async ({ page }) => {
  await page.goto('harga/');
  await page.evaluate(() => {
    window.print = () => {
      dispatchEvent(new Event('beforeprint'));
      const gambar = [...document.images];
      document.body.dataset.cetak = JSON.stringify({
        kosong: gambar.filter((g) => !g.complete || g.naturalWidth === 0).length,
        tertutup: document.querySelectorAll('details.rangkaian:not([open])').length,
      });
    };
  });
  await page.getByRole('button', { name: 'Cetak / PDF' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-cetak', '{"kosong":0,"tertutup":0}');
});

import { expect, test } from '@playwright/test';

for (const [lebar, tinggi] of [
  [360, 740],
  [1440, 900],
  [2560, 1300],
] as const) {
  test.describe(`navbar ${lebar}px`, () => {
    test.use({ viewport: { width: lebar, height: tinggi } });

    test('tetap di atas saat digulir, tanpa bilah bawah', async ({ page }) => {
      for (const jalur of ['', 'harga/', 'skincare/']) {
        await page.goto(jalur);
        await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }));
        await expect.poll(async () => (await page.locator('.kepala').boundingBox())?.y).toBe(0);
        await expect(page.locator('.bilah')).toHaveCount(0);
      }
    });

    test('menyatu di puncak halaman, berlatar setelah digulir', async ({ page }) => {
      for (const jalur of ['', 'kontak/']) {
        await page.goto(jalur);
        const gaya = () =>
          page.locator('.kepala').evaluate((k) => {
            const { backgroundColor, borderBottomColor } = getComputedStyle(k);
            return [backgroundColor, borderBottomColor];
          });
        const bening = 'rgba(0, 0, 0, 0)';
        await expect.poll(gaya).toEqual([bening, bening]);
        await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
        await expect.poll(gaya).toEqual(['rgb(253, 247, 235)', 'rgb(203, 191, 172)']);
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await expect.poll(gaya).toEqual([bening, bening]);
      }
    });

    test('menandai halaman yang dibuka, termasuk Beranda', async ({ page }) => {
      for (const [jalur, nama] of [
        ['', 'Beranda'],
        ['harga/', /harga/i],
        ['tentang/', 'Tentang'],
      ] as const) {
        await page.goto(jalur);
        if (lebar < 768) await page.locator('.kepala summary').click();
        const aktif = page.locator('.kepala nav:visible a[aria-current=page]');
        await expect(aktif).toHaveCount(1);
        await expect(aktif).toContainText(nama);
      }
    });
  });
}

test('satu tombol mengganti bahasa bolak-balik', async ({ page }) => {
  await page.goto('harga/');
  const tombol = page.locator('.kepala [data-bahasa]');
  await expect(tombol).toHaveCount(1);
  await tombol.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Treatments & prices');
  await tombol.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
});

for (const [lebar, tinggi] of [
  [1366, 650],
  [1440, 900],
  [1920, 960],
  [2560, 1300],
  [3840, 2000],
] as const) {
  test(`foto pembuka utuh dan tajam di ${lebar}px`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: tinggi });
    await page.goto('');
    const foto = page.locator('.pembuka .foto img');
    await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    const u = await foto.evaluate((i: HTMLImageElement) => {
      const k = i.getBoundingClientRect();
      const skala = Math.max(k.width / i.naturalWidth, k.height / i.naturalHeight);
      return {
        skala,
        tampakY: k.height / (i.naturalHeight * skala),
        tampakX: k.width / (i.naturalWidth * skala),
      };
    });
    // Tidak pernah diperbesar melebihi ukuran aslinya, dan potongannya tidak menyentuh kemasan.
    expect(u.skala).toBeLessThanOrEqual(1.01);
    expect(u.tampakY).toBeGreaterThan(0.85);
    expect(u.tampakX).toBeGreaterThan(0.75);
  });
}

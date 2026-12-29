import { expect, test } from '@playwright/test';

const HALAMAN = ['', 'harga/', 'harga/facial/', 'skincare/', 'kontak/', 'links/', 'en/', 'admin/'];

for (const h of HALAMAN) {
  test(`/${h} memakai CSP ketat tanpa melanggarnya sendiri`, async ({ page }) => {
    const langgar: string[] = [];
    page.on('console', (m) => {
      if (/Content Security Policy|Refused to/i.test(m.text())) langgar.push(m.text());
    });
    await page.goto(h);
    await page.waitForLoadState('networkidle');
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'none'");
    expect(/script-src ([^;]*)/.exec(csp!)![1]).not.toMatch(/unsafe|\*|https?:/);
    expect(langgar).toEqual([]);
  });
}

test('skrip sisipan tidak dijalankan peramban', async ({ page }) => {
  await page.goto('harga/');
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.bocor = 1';
    document.body.append(s);
    const g = document.createElement('div');
    g.innerHTML = '<img src="x" onerror="window.bocor = 1">';
    document.body.append(g);
  });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => 'bocor' in window)).toBe(false);
});

test('kata kunci pencarian berisi HTML tampil sebagai teks', async ({ page }) => {
  await page.goto(`harga/?q=${encodeURIComponent('<img src=x onerror=alert(1)>')}`);
  await expect(page.getByRole('searchbox')).toHaveValue('<img src=x onerror=alert(1)>');
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
});

test('peta tetap bisa dibuka di bawah CSP', async ({ page }) => {
  await page.route('https://maps.google.com/**', (r) =>
    r.fulfill({ contentType: 'text/html', body: 'peta uji' }),
  );
  await page.goto('kontak/');
  await page.getByRole('button', { name: 'Tampilkan peta' }).click();
  await expect(page.frameLocator('iframe').locator('body')).toHaveText('peta uji');
});

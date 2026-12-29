import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const HALAMAN = [
  '',
  'harga/',
  'harga/brightening/',
  'harga/facial/',
  'harga/paket-aesthetic/',
  'skincare/',
  'tentang/',
  'kontak/',
  'links/',
  'kebijakan-privasi/',
  'tidak-ada/',
  'en/',
  'en/prices/',
  'en/prices/pico-laser/',
  'en/skincare/',
  'en/about/',
  'en/contact/',
  'en/links/',
  'en/privacy-policy/',
];

for (const lebar of [320, 360, 430, 768, 1024, 1440]) {
  test.describe(`${lebar}px`, () => {
    test.use({
      viewport: { width: lebar, height: lebar < 700 ? 780 : 900 },
      contextOptions: { reducedMotion: 'reduce' },
    });
    for (const h of HALAMAN) {
      test(`/${h} tidak meluber, tidak terpotong, dan lolos axe`, async ({ page }) => {
        const galat: string[] = [];
        page.on('pageerror', (e) => galat.push(e.message));
        await page.goto(h);
        await page.evaluate(() => document.fonts.ready);
        const { meluber, terpotong, kecil, sudut } = await page.evaluate(() => {
          const terlihat = (e: Element) =>
            e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
          const kecuali = '.khusus-pembaca, .lompat, dialog, .daftar-isi, .rak, .motif';
          const semua = [...document.querySelectorAll<HTMLElement>('body *')].filter(
            (e) => terlihat(e) && !e.closest(kecuali),
          );
          const w = document.documentElement.clientWidth;
          return {
            meluber: document.documentElement.scrollWidth > w,
            terpotong: semua
              .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
              .filter((e) => {
                const r = e.getBoundingClientRect();
                const potong =
                  getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1;
                return e.tagName !== 'OPTION' && (potong || r.right > w + 1 || r.left < -1);
              })
              .map((e) => e.textContent?.trim().slice(0, 50)),
            // Lembar price list miring; sudutnya pun tidak boleh keluar layar.
            sudut: [...document.querySelectorAll('.tumpukan > *')].filter((e) => {
              const r = e.getBoundingClientRect();
              return r.left < 0 || r.right > w;
            }).length,
            // Tautan di dalam kalimat dikecualikan, sesuai WCAG 2.5.8.
            kecil:
              w < 1000
                ? semua
                    .filter(
                      (e) =>
                        e.matches(
                          'a, button, select, input:not([type=checkbox]), summary, label:has(input)',
                        ) && !e.closest('p:not(.aksi, .pintasan, .tautan)'),
                    )
                    .filter((e) => e.getBoundingClientRect().height < 43.5)
                    .map(
                      (e) =>
                        `${e.textContent?.trim().slice(0, 40)} ${Math.round(e.getBoundingClientRect().height)}px`,
                    )
                : [],
          };
        });
        expect(meluber, 'geser horizontal').toBe(false);
        expect(terpotong, 'teks terpotong').toEqual([]);
        expect(sudut, 'lembar price list keluar layar').toBe(0);
        expect(kecil, 'target sentuh di bawah 44px').toEqual([]);
        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          axe.violations.map(
            (v) =>
              `${v.id}: ${v.nodes
                .slice(0, 3)
                .map((n) => n.target.join(' '))
                .join(' | ')}`,
          ),
        ).toEqual([]);
        expect(galat).toEqual([]);
      });
    }
  });
}

import { defineConfig } from '@playwright/test';

const port = Number(process.env.PORT ?? 4399);
const base = `/${(process.env.BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

/** Menguji hasil build di folder dist, bukan server dev. Jalankan `pnpm build` lebih dulu. */
export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: process.env.UJI_ADMIN ? [] : ['admin/**'],
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  use: {
    baseURL: `http://127.0.0.1:${port}${base}`,
    channel: process.env.CI ? undefined : 'chrome',
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
  },
  webServer: {
    command: `node --import tsx scripts/sajikan.ts ${process.env.DIST ?? 'dist'} ${port}`,
    url: `http://127.0.0.1:${port}${base}`,
    reuseExistingServer: false,
  },
});

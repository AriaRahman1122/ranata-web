/**
 * Menurunkan ikon situs, gambar Open Graph, dan PNG resolusi tinggi dari berkas vektor.
 * Jalankan `pnpm aset` setelah logo atau foto keluarga produk berubah.
 */
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

const LOGO = 'aset-merek/logo';
const PNG = 'aset-merek/png';
const PUBLIK = 'apps/site/public';
const SITUS = 'apps/site/src/logo';
for (const d of [PNG, PUBLIK, SITUS]) mkdirSync(d, { recursive: true });

const svg = (nama: string) => readFileSync(`${LOGO}/${nama}.svg`, 'utf8');
const raster = (isi: string, lebar: number) =>
  sharp(Buffer.from(isi.replace('<svg ', `<svg width="${lebar}" `)), { limitInputPixels: false }).resize({
    width: lebar,
  });

for (const f of readdirSync(LOGO)) {
  const nama = f.replace('.svg', '');
  await raster(svg(nama), nama.includes('mark') ? 3000 : 4000)
    .png({ compressionLevel: 9 })
    .toFile(`${PNG}/${nama}.png`);
}
// Versi web: satu angka di belakang koma sudah cukup, dan berkasnya jauh lebih kecil.
const ringan = (isi: string) =>
  isi.replace(
    / d="([^"]+)"/g,
    (_, d: string) => ` d="${d.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(1)))}"`,
  );
for (const n of ['ranata-logo', 'ranata-mark', 'ranata-skincare']) {
  writeFileSync(`${SITUS}/${n}.svg`, ringan(svg(n)));
}
writeFileSync('apps/admin/src/logo.svg', ringan(svg('ranata-logo')));

// Ikon: wajah di dalam lingkaran krem, seperti foto profil Instagram. Garisnya ditebalkan supaya
// tetap terbaca di tab peramban.
const wajah = /<path[\s\S]*\/>/.exec(svg('ranata-mark'))?.[0];
if (!wajah) throw new Error('Isi ranata-mark.svg tidak dikenali');
const ikon = (sudut: number, tebal = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" rx="${sudut}" fill="#6F4722"/><circle cx="300" cy="300" r="262" fill="#FDF7EB"/><g transform="translate(62 46)" stroke="#6F4722" stroke-width="${tebal}" stroke-linejoin="round">${wajah}</g></svg>`;
writeFileSync(`${PUBLIK}/favicon.svg`, ikon(300, 12));
writeFileSync('apps/admin/public/tanda.svg', ikon(300, 12));
await raster(ikon(300, 16), 48).png().toFile(`${PUBLIK}/favicon-48.png`);
await raster(ikon(0, 10), 180).png().toFile(`${PUBLIK}/apple-touch-icon.png`);
await raster(ikon(0), 512).png().toFile(`${PUBLIK}/logo-512.png`);

const foto = await sharp('apps/site/src/media/bawaan/keluarga.jpg')
  .resize({ width: 700, height: 630, fit: 'cover' })
  .toBuffer();
const logo = await raster(svg('ranata-logo'), 400).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#FDF7EB' } })
  .composite([
    { input: foto, left: 500, top: 0 },
    { input: logo, left: 50, top: 212 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(`${PUBLIK}/og.jpg`);

// Gambar kecil untuk daftar di admin.
const MEDIA = 'apps/site/src/media/bawaan';
mkdirSync('apps/admin/src/bawaan', { recursive: true });
await Promise.all(
  readdirSync(MEDIA)
    .filter((f) => !/^(latar|keluarga)/.test(f))
    .map((f) =>
      sharp(`${MEDIA}/${f}`)
        .resize({ width: 240 })
        .webp({ quality: 72 })
        .toFile(`apps/admin/src/bawaan/${f.replace('.jpg', '.webp')}`),
    ),
);
await sharp(`${MEDIA}/keluarga.jpg`)
  .resize({ width: 1800 })
  .webp({ quality: 80 })
  .toFile('apps/admin/src/bawaan/masuk.webp');
console.log('Aset dibuat.');

/**
 * Memasang Content-Security-Policy di setiap HTML hasil build. GitHub Pages tidak bisa mengirim
 * header, jadi kebijakannya ditulis sebagai <meta>. Untuk hosting yang bisa (Cloudflare Pages),
 * `_headers` menambah perlindungan yang tidak berlaku lewat <meta>, misalnya frame-ancestors.
 */
import { createHash } from 'node:crypto';
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');
const aman = (process.env.SITE_URL ?? '').startsWith('https://');
const supabase = process.env.VITE_SUPABASE_URL ? new URL(process.env.VITE_SUPABASE_URL).origin : '';

/** Skrip sebaris hanya boleh jalan kalau isinya persis sama dengan yang dibangun di sini. */
const sidik = (html: string) => [
  ...new Set(
    [...html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
      .filter(([, atribut = '']) => !/type="application\/(ld\+)?json"/.test(atribut))
      .map(([, , isi = '']) => `'sha256-${createHash('sha256').update(isi).digest('base64')}'`),
  ),
];

const susun = (aturan: Record<string, string>) =>
  Object.entries(aturan)
    .map(([k, v]) => `${k} ${v}`.trim())
    .join('; ') + (aman ? '; upgrade-insecure-requests' : '');

const umum = {
  'default-src': "'none'",
  // Astro dan Radix menulis atribut style, dan CSS tidak bisa menjalankan kode.
  'style-src': "'self' 'unsafe-inline'",
  'font-src': "'self'",
  'base-uri': "'none'",
  'object-src': "'none'",
  'form-action': "'self'",
};

const berkas = globSync('dist/**/*.html').map((f) => f.replaceAll('\\', '/'));
for (const f of berkas) {
  const html = readFileSync(f, 'utf8');
  const admin = f.startsWith('dist/admin/');
  const skrip = ["'self'", ...sidik(html)].join(' ');
  const csp = admin
    ? susun({
        ...umum,
        'script-src': skrip,
        'connect-src': `'self' ${supabase}`,
        'img-src': `'self' data: blob: ${supabase}`,
        'frame-src': "'none'",
      })
    : susun({
        ...umum,
        'script-src': skrip,
        'connect-src': "'self'",
        'img-src': "'self' data:",
        // Peta hanya dimuat setelah pengunjung menekan tombolnya.
        'frame-src': 'https://maps.google.com https://www.google.com',
      });
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;
  const rujukan = html.includes('name="referrer"')
    ? ''
    : '<meta name="referrer" content="strict-origin-when-cross-origin">';
  const hasil = html.replace(/<meta charset="utf-8"\s*\/?>/i, (m) => m + meta + rujukan);
  if (hasil === html) throw new Error(`${f}: <meta charset> tidak ditemukan, CSP gagal dipasang`);
  writeFileSync(f, hasil);
}

writeFileSync(
  'dist/_headers',
  `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000
/admin/*
  Cache-Control: no-store
  X-Robots-Tag: noindex
`,
);
console.log(`CSP dipasang di ${berkas.length} halaman.`);

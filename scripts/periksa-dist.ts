/**
 * Pemeriksaan terakhir sebelum tayang: tidak ada data tersembunyi atau rahasia, dan semua
 * tautan internal mengarah ke berkas yang ada di bawah BASE_PATH.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

// Data lengkap ada di repo ranata-backend, yang di komputer pengelola berada di folder backend/.
const BERKAS_SEED = `${process.env.BACKEND_DIR ?? 'backend'}/data/pricelist-seed.json`;
interface Seed {
  categories: {
    name: string;
    slug: string;
    note?: string | null;
    is_published: boolean;
    items: { name: string; needs_review?: string | null }[];
  }[];
}
const DIST = 'dist';
const base = `/${(process.env.BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
const TEKS = new Set(['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg']);
const berkas = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
  .map((f) => join(DIST, f))
  .filter((f) => statSync(f).isFile() && TEKS.has(extname(f)));
const masalah: string[] = [];

const RAHASIA: [string, RegExp][] = [
  ['kunci Supabase rahasia', /sb_secret_[A-Za-z0-9]/],
  ['token GitHub', /gh[pousr]_[A-Za-z0-9]{30}|github_pat_[A-Za-z0-9]/],
];
const jwt = /eyJ[A-Za-z0-9_-]+\.(eyJ[A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+/g;

// Seed hanya ada di komputer pengelola. Di CI bagian ini dilewati karena snapshot sudah bersih.
const terlarang: string[] = [];
if (existsSync(BERKAS_SEED)) {
  const seed = JSON.parse(readFileSync(BERKAS_SEED, 'utf8')) as Seed;
  const terbit = new Set(
    seed.categories.filter((k) => k.is_published).flatMap((k) => k.items.map((i) => i.name)),
  );
  for (const k of seed.categories) {
    if (!k.is_published) {
      terlarang.push(k.name, `/${k.slug}/`, ...(k.note ? [k.note] : []));
      terlarang.push(...k.items.map((i) => i.name).filter((n) => !terbit.has(n) && n.length > 6));
    }
    terlarang.push(...k.items.flatMap((i) => (i.needs_review ? [i.needs_review] : [])));
  }
} else console.log('Seed tidak ada, pemeriksaan data tersembunyi memakai aturan umum saja.');

for (const f of berkas) {
  const isi = readFileSync(f, 'utf8');
  const admin = f.startsWith(join(DIST, 'admin'));
  for (const [nama, re] of RAHASIA) if (re.test(isi)) masalah.push(`${f}: memuat ${nama}`);
  for (const m of isi.matchAll(jwt)) {
    if (Buffer.from(m[1]!, 'base64url').toString().includes('service_role')) {
      masalah.push(`${f}: memuat service role key`);
    }
  }
  if (!admin && /needs_review|internal_note/.test(isi)) masalah.push(`${f}: memuat kolom internal`);
  for (const t of terlarang) if (isi.includes(t)) masalah.push(`${f}: memuat data tersembunyi "${t}"`);
  if (extname(f) === '.html' && !admin) {
    for (const [, alamat = ''] of isi.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const tujuan = alamat.startsWith(base) ? join(DIST, decodeURI(alamat.slice(base.length))) : '';
      const ada = tujuan && existsSync(alamat.endsWith('/') ? join(tujuan, 'index.html') : tujuan);
      if (!ada) masalah.push(`${f}: tautan ${alamat} tidak ada`);
    }
  }
}
if (masalah.length > 0) {
  console.error([...new Set(masalah)].join('\n'));
  process.exit(1);
}
console.log(
  `${berkas.length} berkas diperiksa (${terlarang.length} teks tersembunyi dicari), tidak ada masalah.`,
);

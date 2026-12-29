/**
 * Mengambil isi terbit dari Supabase ke data/snapshot.json beserta fotonya, sebelum build.
 * Memakai kunci anonim, yang memang hanya bisa membaca isi terbit.
 *
 * Tanpa JOB_ID, kegagalan apa pun hanya diperingatkan: build memakai snapshot terakhir.
 * Dengan JOB_ID (tombol Terbitkan), kegagalan menghentikan build, supaya admin tidak diberi
 * tahu "tayang" padahal isinya masih yang lama.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { publicContentSchema, type PublicContent } from '@ranata/shared';
import { bacaSnapshot, simpanSnapshot } from './lib/snapshot';

const MEDIA = 'apps/site/src/media';
const FOLDER_UNGGAHAN = ['produk', 'galeri', 'tim', 'situs'];
const job = process.env.JOB_ID ?? '';
const url = process.env.SUPABASE_URL ?? '';
const kunci = process.env.SUPABASE_ANON_KEY ?? '';

async function ambil(jalur: string): Promise<Response> {
  let terakhir: unknown;
  for (const jeda of [0, 2000, 6000]) {
    await new Promise((r) => setTimeout(r, jeda));
    try {
      const r = await fetch(`${url}${jalur}`, {
        headers: { apikey: kunci, Authorization: `Bearer ${kunci}` },
        signal: AbortSignal.timeout(15_000),
      });
      if (r.ok) return r;
      terakhir = new Error(`HTTP ${r.status} untuk ${jalur.split('?')[0]}`);
      if (r.status < 500 && r.status !== 429) break;
    } catch (e) {
      terakhir = e;
    }
  }
  throw terakhir;
}

const fotoDari = (isi: PublicContent) =>
  [
    ...isi.products,
    ...isi.team,
    ...isi.gallery,
    ...isi.categories,
    ...isi.categories.flatMap((c) => c.steps),
  ].flatMap(({ image_path: p }) => (p && !p.startsWith('bawaan/') ? [p] : []));

async function unduhFoto(paths: string[]) {
  await Promise.all(
    paths.map(async (p) => {
      const tujuan = join(MEDIA, p);
      if (existsSync(tujuan)) return;
      const isi = Buffer.from(
        await (await ambil(`/storage/v1/object/authenticated/media/${p}`)).arrayBuffer(),
      );
      const meta = await sharp(isi).metadata();
      if (!meta.width || meta.format === 'svg') throw new Error(`Foto ${p} bukan gambar yang didukung`);
      mkdirSync(dirname(tujuan), { recursive: true });
      writeFileSync(tujuan, isi);
    }),
  );
}

function buangFotoLama(dipakai: Set<string>) {
  for (const folder of FOLDER_UNGGAHAN) {
    const lokasi = join(MEDIA, folder);
    if (!existsSync(lokasi)) continue;
    for (const f of readdirSync(lokasi)) {
      if (!dipakai.has(`${folder}/${f}`)) rmSync(join(lokasi, f));
    }
  }
}

try {
  if (!url || !kunci) throw new Error('SUPABASE_URL atau SUPABASE_ANON_KEY belum diisi');
  const r = await ambil('/rest/v1/published_content?select=job_id,data&is_current=is.true&limit=1');
  const [baris] = (await r.json()) as { job_id: string; data: unknown }[];
  if (!baris) throw new Error('Belum ada isi yang diterbitkan dari admin');
  if (job && baris.job_id !== job) throw new Error('Isi terbit bukan milik penerbitan ini');
  const isi = publicContentSchema.parse(baris.data);
  // Foto diunduh sebelum snapshot ditulis, supaya snapshot tidak menunjuk foto yang belum ada.
  const foto = fotoDari(isi);
  await unduhFoto(foto);
  simpanSnapshot(isi);
  buangFotoLama(new Set(foto));
  console.log(`Isi terbaru diambil: ${isi.categories.length} kategori, ${foto.length} foto unggahan.`);
} catch (e) {
  const sebab = e instanceof Error ? e.message : String(e);
  if (job) {
    console.error(`Sinkron gagal: ${sebab}`);
    process.exit(1);
  }
  if (!bacaSnapshot()) {
    console.error(`Sinkron gagal dan data/snapshot.json tidak ada: ${sebab}`);
    process.exit(1);
  }
  console.warn(`::warning::Memakai snapshot terakhir. Sebab: ${sebab}`);
}

import { useQuery } from '@tanstack/react-query';
import { supabase } from './supabase';

const SISI_MAKS = 1600;
const BATAS_UNGGAH = 2 * 1024 * 1024;
const BATAS_MASUK = 25 * 1024 * 1024;
const TIPE = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const bawaan = import.meta.glob<string>('../bawaan/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

export class GalatGambar extends Error {
  readonly code = 'P0001';
}

/** Mengecilkan foto di browser. Metadata (termasuk lokasi GPS) ikut hilang karena digambar ulang. */
async function kompres(berkas: File): Promise<Blob> {
  if (!TIPE.includes(berkas.type)) {
    throw new GalatGambar(
      'Pakai foto JPG, PNG, WebP, atau AVIF. Berkas SVG, HEIC, dan PDF tidak bisa dipakai.',
    );
  }
  if (berkas.size > BATAS_MASUK)
    throw new GalatGambar('Foto lebih dari 25 MB. Kecilkan dulu, lalu unggah lagi.');
  const bitmap = await createImageBitmap(berkas).catch(() => {
    throw new GalatGambar('Foto tidak bisa dibaca. Coba simpan ulang sebagai JPG.');
  });
  const skala = Math.min(1, SISI_MAKS / Math.max(bitmap.width, bitmap.height));
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.round(bitmap.width * skala);
  kanvas.height = Math.round(bitmap.height * skala);
  kanvas.getContext('2d')?.drawImage(bitmap, 0, 0, kanvas.width, kanvas.height);
  bitmap.close();
  for (const mutu of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((ok) => kanvas.toBlob(ok, 'image/webp', mutu));
    if (blob && blob.size <= BATAS_UNGGAH) return blob;
  }
  throw new GalatGambar('Foto masih terlalu besar setelah dikompres. Coba foto lain.');
}

export async function unggahGambar(berkas: File, folder: string): Promise<string> {
  const blob = await kompres(berkas);
  // Safari lama tidak bisa menulis WebP dan diam-diam menghasilkan PNG.
  const ext = blob.type === 'image/webp' ? 'webp' : 'png';
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return path;
}

/** Gambar bawaan ikut di bundel, gambar unggahan dibaca lewat tautan sementara. */
export const useAlamatGambar = (path: string | null) =>
  useQuery({
    queryKey: ['gambar', path],
    enabled: path !== null,
    staleTime: 50 * 60_000,
    queryFn: async () => {
      if (path?.startsWith('bawaan/')) {
        const nama = path.slice(7).replace(/\.\w+$/, '');
        return bawaan[`../bawaan/${nama}.webp`] ?? null;
      }
      const { data, error } = await supabase.storage.from('media').createSignedUrl(path ?? '', 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });

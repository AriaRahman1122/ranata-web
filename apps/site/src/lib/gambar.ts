import type { ImageMetadata } from 'astro';

const berkas = import.meta.glob<{ default: ImageMetadata }>('../media/**/*.{jpg,png,webp,avif}', {
  eager: true,
});

/** Null bila berkasnya tidak ada, sehingga slot foto hilang dengan rapi. */
export const gambar = (path: string | null): ImageMetadata | null =>
  path ? (berkas[`../media/${path}`]?.default ?? null) : null;

import type { z } from 'zod';
import type { NamaTabel } from '@/lib/tipe';

export type Nilai = Record<string, unknown>;

interface Umum {
  nama: string;
  label: string;
  bantuan?: string;
}
export type Kolom = Umum &
  (
    | { jenis: 'teks' | 'paragraf' | 'rupiah' | 'angka' | 'jam' | 'terbit' }
    /** Slug mengikuti kolom sumber selama data belum pernah disimpan. */
    | { jenis: 'slug'; sumber: string }
    | { jenis: 'baris'; contoh?: string }
    | { jenis: 'pilih' | 'banyak'; opsi: Record<string, string> }
    /** Daftar pilihannya diambil dari menu Kategori. */
    | { jenis: 'kategori' }
    | { jenis: 'gambar'; folder: 'produk' | 'galeri' | 'tim' | 'situs' }
  );

/** Sepasang isian: teks Indonesia, lalu versi Inggrisnya di kolom `x_en`. */
export const duaBahasa = (k: Umum & { jenis: 'teks' | 'paragraf' }): Kolom[] => [
  k,
  {
    nama: `${k.nama}_en`,
    jenis: k.jenis,
    label: `${k.label} (Inggris)`,
    bantuan: 'Kalau kosong, situs versi Inggris memakai teks Indonesianya.',
  },
];

export interface Definisi {
  tabel: Exclude<NamaTabel, 'treatments' | 'treatment_variants' | 'packages'>;
  judul: string;
  satuan: string;
  ket: string;
  kosong: string;
  skema: z.ZodType<Nilai, Nilai>;
  kolom: Kolom[];
  awal: Nilai;
  nama: (b: Nilai) => string;
  rincian: (b: Nilai) => string;
  /** Kunci tautan dipakai kode situs, jadi baris bawaan tidak boleh digandakan begitu saja. */
  unik?: string[];
}

export const slugkan = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

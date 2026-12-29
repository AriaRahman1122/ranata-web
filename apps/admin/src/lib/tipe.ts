import type { z } from 'zod';
import type {
  branchInput,
  categoryInput,
  faqInput,
  galleryInput,
  linkInput,
  packageInput,
  productInput,
  stepInput,
  teamInput,
  treatmentInput,
  variantInput,
} from '@ranata/shared';

export interface Meta {
  id: string;
  sort_order: number;
  is_published: boolean;
  deleted_at: string | null;
  updated_at: string;
}
type Baris<S extends z.ZodType> = z.output<S> & Meta;

export interface PetaTabel {
  categories: Baris<typeof categoryInput>;
  treatments: Baris<typeof treatmentInput>;
  treatment_variants: Baris<typeof variantInput> & { treatment_id: string };
  packages: Omit<Baris<typeof packageInput>, 'items'> & {
    package_items: { label: string; sort_order: number }[];
  };
  treatment_steps: Baris<typeof stepInput>;
  products: Baris<typeof productInput>;
  links: Baris<typeof linkInput>;
  branches: Baris<typeof branchInput>;
  team_members: Baris<typeof teamInput>;
  gallery: Baris<typeof galleryInput>;
  faqs: Baris<typeof faqInput>;
}
export type NamaTabel = keyof PetaTabel;

export const LABEL_TABEL: Record<string, string> = {
  categories: 'Kategori',
  treatments: 'Treatment',
  treatment_variants: 'Harga',
  packages: 'Paket',
  package_items: 'Isi paket',
  treatment_steps: 'Langkah treatment',
  products: 'Produk',
  links: 'Tautan & kontak',
  branches: 'Lokasi',
  team_members: 'Tim',
  gallery: 'Galeri',
  faqs: 'FAQ',
  site_settings: 'Pengaturan',
  profiles: 'Pengguna',
};

/** Nama yang dikenali manusia dari satu baris data apa pun. */
export function namaBaris(b: Record<string, unknown> | null): string {
  if (!b) return '(tanpa nama)';
  for (const k of ['name', 'label', 'question', 'image_alt', 'full_name', 'key']) {
    if (typeof b[k] === 'string' && b[k]) return b[k];
  }
  return '(tanpa nama)';
}

export type Peran = 'owner' | 'editor';
export interface Profil {
  id: string;
  full_name: string;
  email: string;
  role: Peran;
}
export type StatusTerbit = 'menunggu' | 'membangun' | 'tayang' | 'gagal';
export interface Pekerjaan {
  id: string;
  status: StatusTerbit;
  requested_by_name: string;
  message: string | null;
  run_url: string | null;
  created_at: string;
  finished_at: string | null;
}

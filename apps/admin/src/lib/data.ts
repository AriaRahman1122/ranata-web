import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { bandingkan, publicContentSchema, type SettingKey } from '@ranata/shared';
import { pesanGalat } from './galat';
import { supabase } from './supabase';
import type { NamaTabel, Pekerjaan, PetaTabel, Profil } from './tipe';

/** Semua akses Supabase lewat berkas ini, supaya halaman hanya mengurus tampilan. */
async function hasil<T>(p: PromiseLike<{ data: T; error: unknown }>): Promise<NonNullable<T>> {
  const { data, error } = await p;
  if (error) throw error;
  return data as NonNullable<T>;
}

const kolom = (t: NamaTabel) => (t === 'packages' ? '*, package_items(label, sort_order)' : '*');

const ambilTabel = <T extends NamaTabel>(tabel: T) =>
  hasil(
    supabase
      .from(tabel)
      .select(kolom(tabel))
      .is('deleted_at', null)
      .order('sort_order')
      .order('id')
      .overrideTypes<PetaTabel[T][], { merge: false }>(),
  ) as Promise<PetaTabel[T][]>;

export const useTabel = <T extends NamaTabel>(tabel: T) =>
  useQuery({ queryKey: ['tabel', tabel], queryFn: () => ambilTabel(tabel) });

/** Mutasi dengan toast dan penyegaran. Setiap perubahan isi juga mengubah jumlah draf. */
export function useAksi<V, H = unknown>(
  jalankan: (v: V) => Promise<H>,
  opsi: { sukses?: string | ((v: V, h: H) => string); kunci?: string[][] } = {},
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: jalankan,
    onSuccess: (h, v) => {
      const s = typeof opsi.sukses === 'function' ? opsi.sukses(v, h) : opsi.sukses;
      if (s) toast.success(s);
    },
    onError: (e) => toast.error(pesanGalat(e), { duration: 8000 }),
    onSettled: () =>
      Promise.all(
        (opsi.kunci ?? [['tabel'], ['draf'], ['riwayat'], ['sampah']]).map(async (queryKey) => {
          // Pemuatan pertama yang masih berjalan membawa isi lama, dan invalidate saja tidak mengulangnya.
          await qc.cancelQueries({ queryKey });
          await qc.invalidateQueries({ queryKey });
        }),
      ),
  });
}

export const simpanBaris = async (tabel: NamaTabel, id: string | null, nilai: object) => {
  if (id) {
    // `select` memastikan penolakan RLS (nol baris berubah) terlihat sebagai galat.
    await hasil(supabase.from(tabel).update(nilai).eq('id', id).select('id').single());
    return id;
  }
  const terakhir = await hasil(
    supabase.from(tabel).select('sort_order').order('sort_order', { ascending: false }).limit(1),
  );
  const sort_order = Number(terakhir[0]?.sort_order ?? 0) + 1;
  const baru = await hasil(
    supabase
      .from(tabel)
      .insert({ ...nilai, sort_order })
      .select('id')
      .single(),
  );
  return String(baru.id);
};

export const keSampah = (tabel: NamaTabel, id: string) =>
  simpanBaris(tabel, id, { deleted_at: new Date().toISOString() });

export const urutkan = async (tabel: NamaTabel, ids: string[]) => {
  await hasil(supabase.rpc('reorder_rows', { p_table: tabel, p_ids: ids }));
};

export type PerubahanHarga = {
  table: 'treatment_variants' | 'packages';
  price: number;
  price_max: number | null;
  normal_price?: number | null;
  unit?: string | null;
} & ({ id: string } | { id: null; category_slug: string; name: string; label: string | null });

export const simpanHarga = (baris: PerubahanHarga[]) =>
  hasil(supabase.rpc('save_price_rows', { p_rows: baris })) as Promise<number>;

export const simpanPaket = (paket: object, items: string[]) =>
  hasil(supabase.rpc('save_package', { p_package: paket, p_items: items })) as Promise<string>;

// ---------------------------------------------------------------- Pengaturan

export const usePengaturan = () =>
  useQuery({
    queryKey: ['tabel', 'site_settings'],
    queryFn: async () => {
      const baris = await hasil(supabase.from('site_settings').select('key, value'));
      return Object.fromEntries(baris.map((b) => [String(b.key), b.value as unknown])) as Record<
        SettingKey,
        unknown
      >;
    },
  });

export const simpanPengaturan = (key: SettingKey, value: unknown) =>
  hasil(supabase.from('site_settings').update({ value }).eq('key', key).select('id').single());

// ---------------------------------------------------------------- Penerbitan

const isiDraf = async () => {
  const p = publicContentSchema.safeParse(await hasil(supabase.rpc('preview_public_content')));
  if (p.success) return p.data;
  const bagian = p.error.issues[0]?.path.join(' > ') ?? '';
  throw {
    code: 'P0001',
    message:
      bagian === 'branches'
        ? 'Minimal satu lokasi harus tampil. Buka menu Lokasi & jam buka, lalu nyalakan satu lokasi.'
        : `Ada isian yang belum lengkap (${bagian}). Perbaiki dulu sebelum menerbitkan.`,
  };
};

const isiTayang = async () => {
  const baris = await hasil(
    supabase.from('published_content').select('data').eq('is_current', true).limit(1),
  );
  return baris[0] ? publicContentSchema.parse(baris[0].data) : null;
};

export const useDraf = () =>
  useQuery({
    queryKey: ['draf'],
    queryFn: async () => {
      const [draf, tayang] = await Promise.all([isiDraf(), isiTayang()]);
      return { draf, pernahTerbit: tayang !== null, perbedaan: bandingkan(tayang, draf) };
    },
  });

const berjalan = (p: Pekerjaan | undefined) => p?.status === 'menunggu' || p?.status === 'membangun';

export const usePekerjaan = () =>
  useQuery({
    queryKey: ['pekerjaan'],
    queryFn: () =>
      hasil(
        supabase
          .from('publish_jobs')
          .select('id, status, requested_by_name, message, run_url, created_at, finished_at')
          .order('created_at', { ascending: false })
          .limit(10)
          .overrideTypes<Pekerjaan[], { merge: false }>(),
      ) as Promise<Pekerjaan[]>,
    refetchInterval: (q) => (berjalan(q.state.data?.[0]) ? 4000 : false),
  });

/** Edge Function membalas { pesan } berbahasa Indonesia ketika gagal. */
export async function panggilFungsi(nama: string, body: object = {}) {
  const { error } = await supabase.functions.invoke(nama, { body });
  if (!error) return;
  const konteks: unknown = (error as { context?: unknown }).context;
  if (konteks instanceof Response) {
    const isi: unknown = await konteks.json().catch(() => null);
    if (typeof isi === 'object' && isi !== null && 'pesan' in isi) {
      throw { code: 'P0001', message: String(isi.pesan) };
    }
  }
  throw error;
}

export const useDenyut = () =>
  useQuery({
    queryKey: ['denyut'],
    queryFn: async () => {
      const b = await hasil(supabase.from('heartbeats').select('last_ping').limit(1));
      const hariDiam = b[0] ? (Date.now() - Date.parse(String(b[0].last_ping))) / 86_400_000 : 0;
      return Math.floor(hariDiam);
    },
  });

// ---------------------------------------------------------------- Riwayat, sampah, pengguna

export interface Riwayat {
  id: number;
  table_name: string;
  row_id: string;
  action: 'insert' | 'update' | 'delete';
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  actor_name: string;
  created_at: string;
}

export const useRiwayat = (tabel: string, halaman: number) =>
  useQuery({
    queryKey: ['riwayat', tabel, halaman],
    queryFn: () => {
      let q = supabase.from('audit_logs').select('*').order('id', { ascending: false });
      if (tabel) q = q.eq('table_name', tabel);
      return hasil(
        q.range(halaman * 40, halaman * 40 + 40).overrideTypes<Riwayat[], { merge: false }>(),
      ) as Promise<Riwayat[]>;
    },
  });

export const pulihkanRiwayat = async (id: number) => {
  await hasil(supabase.rpc('restore_audit_log', { p_log: id }));
};

const TABEL_SAMPAH: NamaTabel[] = [
  'categories',
  'treatments',
  'treatment_variants',
  'packages',
  'products',
  'links',
  'branches',
  'team_members',
  'gallery',
  'faqs',
  'treatment_steps',
];
export interface BarisSampah {
  tabel: NamaTabel;
  id: string;
  deleted_at: string;
  isi: Record<string, unknown>;
}
export const useSampah = () =>
  useQuery({
    queryKey: ['sampah'],
    queryFn: async () => {
      const semua = await Promise.all(
        TABEL_SAMPAH.map(async (tabel) => {
          const baris = await hasil(
            supabase
              .from(tabel)
              .select(tabel === 'treatment_variants' ? '*, treatments(name)' : '*')
              .not('deleted_at', 'is', null)
              .overrideTypes<Record<string, unknown>[], { merge: false }>(),
          );
          return (baris as Record<string, unknown>[]).map((isi): BarisSampah => ({
            tabel,
            id: String(isi.id),
            deleted_at: String(isi.deleted_at),
            isi,
          }));
        }),
      );
      return semua.flat().sort((a, b) => b.deleted_at.localeCompare(a.deleted_at));
    },
  });

export const hapusPermanen = (tabel: NamaTabel, id: string) =>
  hasil(supabase.from(tabel).delete().eq('id', id).select('id').single());

export type Pengguna = Profil & { is_active: boolean };
export const usePengguna = () =>
  useQuery({
    queryKey: ['pengguna'],
    queryFn: () =>
      hasil(
        supabase
          .from('profiles')
          .select('id, full_name, email, role, is_active')
          .order('created_at')
          .overrideTypes<Pengguna[], { merge: false }>(),
      ) as Promise<Pengguna[]>,
  });
export const ubahPengguna = (id: string, nilai: Partial<Pick<Pengguna, 'role' | 'is_active'>>) =>
  hasil(supabase.from('profiles').update(nilai).eq('id', id).select('id').single());

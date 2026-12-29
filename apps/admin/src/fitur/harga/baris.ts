import { useMemo } from 'react';
import { namaVarian, type BarisCsv } from './nama';
import { useTabel } from '@/lib/data';
import type { PetaTabel } from '@/lib/tipe';

/** Satu baris harga di tabel admin: varian treatment atau paket. */
export interface BarisHarga extends BarisCsv {
  id: string;
  nama: string;
  kategori: PetaTabel['categories'];
  treatment: PetaTabel['treatments'] | null;
  varian: PetaTabel['treatment_variants'] | null;
  paket: PetaTabel['packages'] | null;
  needs_review: string | null;
  /** Tampil hanya jika baris, treatment, dan kategorinya sama-sama dinyalakan. */
  is_published: boolean;
  tertutup: string | null;
}

export function useBarisHarga() {
  const kategori = useTabel('categories');
  const treatment = useTabel('treatments');
  const varian = useTabel('treatment_variants');
  const paket = useTabel('packages');
  const semua = [kategori, treatment, varian, paket];

  const baris = useMemo(() => {
    if (!kategori.data || !treatment.data || !varian.data || !paket.data) return null;
    const petaVarian = Map.groupBy(varian.data, (v) => v.treatment_id);
    const petaTreatment = Map.groupBy(treatment.data, (t) => t.category_id);
    const petaPaket = Map.groupBy(paket.data, (p) => p.category_id);
    return kategori.data.flatMap((k): BarisHarga[] => {
      const tutupKategori = k.is_published ? null : `Kategori ${k.name} disembunyikan`;
      return [
        ...(petaTreatment.get(k.id) ?? []).flatMap((t) =>
          (petaVarian.get(t.id) ?? []).map((v) => ({
            id: v.id,
            table: 'treatment_variants' as const,
            category_slug: k.slug,
            name: t.name,
            label: v.label,
            unit: v.unit,
            price: v.price,
            price_max: v.price_max,
            normal_price: v.normal_price,
            nama: namaVarian(t.name, v.label),
            kategori: k,
            treatment: t,
            varian: v,
            paket: null,
            needs_review: v.needs_review,
            is_published: v.is_published,
            tertutup: tutupKategori ?? (t.is_published ? null : `Treatment ${t.name} disembunyikan`),
          })),
        ),
        ...(petaPaket.get(k.id) ?? []).map((p) => ({
          id: p.id,
          table: 'packages' as const,
          category_slug: k.slug,
          name: p.name,
          label: null,
          unit: null,
          price: p.price,
          price_max: p.price_max,
          normal_price: p.normal_price,
          nama: p.name,
          kategori: k,
          treatment: null,
          varian: null,
          paket: p,
          needs_review: p.needs_review,
          is_published: p.is_published,
          tertutup: tutupKategori,
        })),
      ];
    });
  }, [kategori.data, treatment.data, varian.data, paket.data]);

  return {
    baris,
    kategori: kategori.data ?? [],
    treatment: treatment.data ?? [],
    memuat: semua.some((q) => q.isPending),
    galat: semua.find((q) => q.isError)?.error ?? null,
    ulang: () => semua.forEach((q) => void q.refetch()),
  };
}

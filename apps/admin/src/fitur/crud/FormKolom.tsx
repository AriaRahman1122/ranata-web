import type { ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch, type Control } from 'react-hook-form';
import type { z } from 'zod';
import { PanelForm } from '@/components/bersama/PanelForm';
import { Isian } from './Isian';
import { slugkan, type Kolom, type Nilai } from './kolom';

interface Props {
  judul: string;
  ket?: string;
  skema: z.ZodType<Nilai, Nilai>;
  kolom: Kolom[];
  awal: Nilai;
  baru: boolean;
  tutup: () => void;
  simpan: (v: Nilai) => Promise<unknown>;
  /** Peringatan yang tidak menghalangi simpan, misalnya promo tidak lebih murah dari harga normal. */
  peringatan?: (v: Nilai) => ReactNode;
}

const rapikanBaris = (kolom: Kolom[], v: Nilai): Nilai =>
  Object.fromEntries(
    Object.entries(v).map(([k, x]) => [
      k,
      kolom.find((c) => c.nama === k)?.jenis === 'baris' && Array.isArray(x)
        ? x.map((s) => String(s).trim()).filter(Boolean)
        : x,
    ]),
  );

export function FormKolom({ judul, ket, skema, kolom, awal, baru, tutup, simpan, peringatan }: Props) {
  const nilaiAwal = Object.fromEntries(kolom.map((k) => [k.nama, awal[k.nama] ?? null]));
  const periksa = zodResolver(skema);
  const form = useForm<Nilai>({
    defaultValues: nilaiAwal,
    resolver: (v, c, o) => periksa(rapikanBaris(kolom, v), c, o),
  });
  const { isSubmitting, dirtyFields } = form.formState;
  const berubah = form.formState.isDirty;

  const kirim = form.handleSubmit(async (v) => {
    try {
      await simpan(v);
      tutup();
    } catch {
      // Pesannya sudah ditampilkan useAksi. Panel tetap terbuka supaya isian tidak hilang.
    }
  });

  return (
    <PanelForm
      judul={judul}
      ket={ket}
      berubah={berubah}
      sibuk={isSubmitting}
      tutup={tutup}
      kirim={(e) => void kirim(e)}
    >
      {kolom.map((k) => (
        <Controller
          key={k.nama}
          control={form.control}
          name={k.nama}
          render={({ field, fieldState }) => (
            <Isian
              kolom={k}
              nilai={field.value}
              galat={fieldState.error}
              ubah={(v) => {
                field.onChange(v);
                for (const s of kolom) {
                  if (baru && s.jenis === 'slug' && s.sumber === k.nama && !dirtyFields[s.nama]) {
                    form.resetField(s.nama, { defaultValue: slugkan(String(v)) });
                  }
                }
              }}
            />
          )}
        />
      ))}
      {peringatan && <Peringatan control={form.control} buat={peringatan} />}
    </PanelForm>
  );
}

function Peringatan({ control, buat }: { control: Control<Nilai>; buat: (v: Nilai) => ReactNode }) {
  const isi = buat(useWatch({ control }));
  return (
    <div role="status">
      {isi && (
        <p className="rounded-md border border-amber-700/40 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {isi}
        </p>
      )}
    </div>
  );
}

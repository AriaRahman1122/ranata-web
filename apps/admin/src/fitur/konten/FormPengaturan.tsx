import type { ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { settingsSchemas, type SettingKey } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Isian } from '@/fitur/crud/Isian';
import type { Kolom, Nilai } from '@/fitur/crud/kolom';
import { usePenjagaPerubahan } from '@/hooks/penjaga-perubahan';
import { simpanPengaturan, useAksi } from '@/lib/data';

interface Props {
  kunci: SettingKey;
  judul: string;
  ket?: ReactNode;
  kolom: Kolom[];
  /** Nilai tersimpan diubah dulu bila bentuknya bukan objek (misalnya satu teks). */
  nilai: unknown;
  bungkus?: { ke: (v: unknown) => Nilai; dari: (v: Nilai) => unknown };
  sisipan?: (v: Nilai) => ReactNode;
}

const SAMA = { ke: (v: unknown) => v as Nilai, dari: (v: Nilai): unknown => v };

export function FormPengaturan({ kunci, judul, ket, kolom, nilai, bungkus = SAMA, sisipan }: Props) {
  const simpan = useAksi((v: unknown) => simpanPengaturan(kunci, v), {
    sukses: `${judul} tersimpan sebagai draf.`,
  });
  const skema = settingsSchemas[kunci] as z.ZodType;
  const form = useForm<Nilai>({
    values: bungkus.ke(nilai),
    resolver: async (v, c, o) => {
      if (bungkus === SAMA) return zodResolver(skema as z.ZodType<Nilai, Nilai>)(v, c, o);
      const r = skema.safeParse(bungkus.dari(v));
      return r.success
        ? { values: v, errors: {} }
        : {
            values: {},
            errors: { [kolom[0]!.nama]: { type: 'validate', message: r.error.issues[0]?.message ?? '' } },
          };
    },
  });
  const { isDirty, isSubmitting } = form.formState;
  const dialog = usePenjagaPerubahan(isDirty);
  const kini = useWatch({ control: form.control });
  const kirim = form.handleSubmit((v) =>
    simpan.mutateAsync(bungkus.dari(v)).then(
      () => form.reset(v),
      () => undefined,
    ),
  );

  return (
    <section className="rounded-lg border bg-card p-5">
      <h2 className="text-lg font-semibold">{judul}</h2>
      {ket && <div className="mt-1 max-w-prose text-muted-foreground">{ket}</div>}
      <form onSubmit={(e) => void kirim(e)} noValidate className="mt-4 grid max-w-2xl gap-5">
        {kolom.map((k) => (
          <Controller
            key={k.nama}
            control={form.control}
            name={k.nama}
            render={({ field, fieldState }) => (
              <Isian kolom={k} nilai={field.value} ubah={field.onChange} galat={fieldState.error} />
            )}
          />
        ))}
        {sisipan?.(kini)}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
          {isDirty && (
            <Button type="button" variant="ghost" onClick={() => form.reset()}>
              Batalkan perubahan
            </Button>
          )}
        </div>
      </form>
      {dialog}
    </section>
  );
}

import { FormKolom } from '@/fitur/crud/FormKolom';
import type { Nilai } from '@/fitur/crud/kolom';
import { simpanBaris, simpanPaket, useAksi } from '@/lib/data';
import type { PetaTabel } from '@/lib/tipe';
import type { BarisHarga } from './baris';
import { FORM_VARIAN, formPaket, formTreatment, peringatanPromo } from './form';

export type Panel =
  | { jenis: 'varian'; id: string | null; treatment: PetaTabel['treatments']; awal: Nilai }
  | { jenis: 'treatment'; id: string | null; awal: Nilai }
  | { jenis: 'paket'; id: string | null; awal: Nilai };

export const awalPaket = (p: PetaTabel['packages']): Nilai => ({
  ...p,
  items: [...p.package_items].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.label),
});

export const panelEdit = (b: BarisHarga): Panel =>
  b.paket
    ? { jenis: 'paket', id: b.id, awal: awalPaket(b.paket) }
    : { jenis: 'varian', id: b.id, treatment: b.treatment!, awal: { ...b.varian } };

interface Props {
  panel: Panel;
  kategori: PetaTabel['categories'][];
  tutup: () => void;
  /** Treatment baru belum punya harga, jadi form harganya langsung dibuka. */
  lanjut: (p: Panel) => void;
}

const opsi = (k: PetaTabel['categories'][], jenis: 'treatment' | 'package') =>
  Object.fromEntries(k.filter((x) => x.kind === jenis).map((x) => [x.id, x.name]));

export function PanelHarga({ panel, kategori, tutup, lanjut }: Props) {
  const simpan = useAksi((f: () => Promise<unknown>) => f(), { sukses: 'Tersimpan sebagai draf.' });
  const baru = panel.id === null;
  const umum = { awal: panel.awal, baru, tutup };

  if (panel.jenis === 'varian') {
    const t = panel.treatment;
    return (
      <FormKolom
        {...umum}
        {...FORM_VARIAN}
        awal={{ ...FORM_VARIAN.awal, ...panel.awal }}
        judul={baru ? `Tambah harga ${t.name}` : `Edit harga ${t.name}`}
        peringatan={peringatanPromo}
        simpan={(v) =>
          simpan.mutateAsync(() => simpanBaris('treatment_variants', panel.id, { ...v, treatment_id: t.id }))
        }
      />
    );
  }
  if (panel.jenis === 'treatment') {
    const f = formTreatment(opsi(kategori, 'treatment'));
    return (
      <FormKolom
        {...umum}
        {...f}
        awal={{ ...f.awal, ...panel.awal }}
        judul={baru ? 'Tambah treatment' : 'Edit treatment'}
        ket={baru ? 'Setelah ini kamu mengisi harganya.' : undefined}
        tutup={() => tutup()}
        simpan={async (v) => {
          const id = (await simpan.mutateAsync(() => simpanBaris('treatments', panel.id, v))) as string;
          if (baru) {
            const treatment = { ...(v as unknown as PetaTabel['treatments']), id };
            queueMicrotask(() => lanjut({ jenis: 'varian', id: null, treatment, awal: {} }));
          }
        }}
      />
    );
  }
  const f = formPaket(opsi(kategori, 'package'));
  return (
    <FormKolom
      {...umum}
      {...f}
      awal={{ ...f.awal, ...panel.awal }}
      judul={baru ? 'Tambah paket' : `Edit ${String(panel.awal.name)}`}
      peringatan={peringatanPromo}
      simpan={({ items, ...v }) =>
        simpan.mutateAsync(() => simpanPaket({ ...v, id: panel.id }, items as string[]))
      }
    />
  );
}

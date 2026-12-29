import { useState } from 'react';
import { formatHarga, periksaCsv, type BarisCsv, type GalatCsv } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { simpanHarga, useAksi, type PerubahanHarga } from '@/lib/data';
import type { PetaTabel } from '@/lib/tipe';
import type { BarisHarga } from './baris';
import { namaVarian } from './nama';

interface Hasil {
  perubahan: { b: BarisCsv; lama: BarisHarga | null }[];
  galat: GalatCsv[];
  sama: number;
}

export function ImporCsv({
  baris,
  kategori,
  tutup,
}: {
  baris: BarisHarga[];
  kategori: PetaTabel['categories'][];
  tutup: () => void;
}) {
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const simpan = useAksi((v: PerubahanHarga[]) => simpanHarga(v), {
    sukses: (_, n) => `${n} baris diimpor sebagai draf.`,
  });

  const baca = async (f: File | undefined) => {
    if (!f) return setHasil(null);
    if (f.size > 1024 * 1024) {
      return setHasil({
        perubahan: [],
        sama: 0,
        galat: [{ baris: 0, pesan: 'Berkas lebih dari 1 MB. Pastikan ini CSV hasil ekspor.' }],
      });
    }
    const peta = new Map(baris.map((b) => [b.id, b]));
    const r = periksaCsv(await f.text(), {
      idTreatment: new Set(baris.filter((b) => b.varian).map((b) => b.id)),
      idPaket: new Set(baris.filter((b) => b.paket).map((b) => b.id)),
      slugTreatment: new Set(kategori.filter((k) => k.kind === 'treatment').map((k) => k.slug)),
    });
    const semua = r.baris.map((b) => ({ b, lama: b.id ? (peta.get(b.id) ?? null) : null }));
    const perubahan = semua.filter(
      ({ b, lama }) =>
        !lama ||
        b.price !== lama.price ||
        b.price_max !== lama.price_max ||
        b.normal_price !== lama.normal_price ||
        (b.table === 'treatment_variants' && b.unit !== lama.unit),
    );
    setHasil({ perubahan, galat: r.galat, sama: semua.length - perubahan.length });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && tutup()}>
      <DialogContent className="flex max-h-[92dvh] flex-col sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Impor harga dari CSV</DialogTitle>
          <DialogDescription>
            Ekspor dulu, ubah angkanya di Excel, lalu pilih berkasnya di sini. Yang dibaca: harga, harga
            tertinggi, harga normal, dan satuan. Nama tidak ikut berubah. Baris tanpa id menjadi harga baru.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label htmlFor="berkas-csv">Berkas CSV</Label>
          <input
            id="berkas-csv"
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => void baca(e.target.files?.[0])}
            className="text-sm file:mr-3 file:min-h-9 file:rounded-md file:border file:border-input file:bg-card file:px-3 file:font-medium"
          />
        </div>
        {hasil && (
          <div
            className="min-h-0 flex-1 overflow-y-auto"
            tabIndex={0}
            role="region"
            aria-label="Hasil pemeriksaan berkas"
          >
            {hasil.galat.length > 0 && (
              <div role="alert" className="mb-4 rounded-md border border-destructive/40 p-3">
                <p className="font-semibold text-destructive">
                  {hasil.galat.length} baris bermasalah. Perbaiki di berkasnya, lalu pilih ulang.
                </p>
                <ul className="mt-2 grid gap-1 text-sm">
                  {hasil.galat.map((g, i) => (
                    <li key={i}>
                      {g.baris > 0 && <strong>Baris {g.baris}: </strong>}
                      {g.pesan}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mb-2">
              {hasil.perubahan.length} baris berubah, {hasil.sama} baris sama.
            </p>
            <ul className="divide-y rounded-md border empty:hidden">
              {hasil.perubahan.map(({ b, lama }, i) => (
                <li key={b.id ?? `baru-${i}`} className="flex flex-wrap justify-between gap-x-4 px-3 py-2">
                  <span>{lama?.nama ?? `Baru: ${namaVarian(b.name, b.label)}`}</span>
                  <span className="tabular-nums">
                    {lama && <s className="text-muted-foreground">{formatHarga(lama)}</s>}{' '}
                    <strong>{formatHarga(b)}</strong>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={tutup}>
            Batal
          </Button>
          <Button
            disabled={!hasil || hasil.galat.length > 0 || hasil.perubahan.length === 0 || simpan.isPending}
            onClick={() =>
              hasil &&
              simpan.mutate(
                hasil.perubahan.map((h) => h.b as PerubahanHarga),
                { onSuccess: tutup },
              )
            }
          >
            {simpan.isPending ? 'Menyimpan...' : `Simpan ${hasil?.perubahan.length ?? 0} baris`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

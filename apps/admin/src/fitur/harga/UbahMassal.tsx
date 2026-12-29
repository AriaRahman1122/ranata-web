import { useState } from 'react';
import { formatHarga, promoJanggal, ubahHarga } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { simpanHarga, useAksi, type PerubahanHarga } from '@/lib/data';
import type { BarisHarga } from './baris';

export function UbahMassal({ baris, tutup }: { baris: BarisHarga[]; tutup: () => void }) {
  const [arah, setArah] = useState<'naik' | 'turun'>('naik');
  const [mode, setMode] = useState<'persen' | 'nominal'>('persen');
  const [ketikan, setKetikan] = useState('');
  const [pembulatan, setPembulatan] = useState('1000');
  const simpan = useAksi((v: PerubahanHarga[]) => simpanHarga(v), {
    sukses: (_, n) => `${n} harga diubah sebagai draf.`,
  });

  const angka = Number(ketikan.replace(mode === 'nominal' ? /\./g : ',', mode === 'nominal' ? '' : '.'));
  const sah =
    ketikan !== '' &&
    Number.isFinite(angka) &&
    angka > 0 &&
    (mode === 'nominal' || arah === 'naik' || angka < 100);
  const atur = { mode, nilai: arah === 'naik' ? angka : -angka, pembulatan: Number(pembulatan) };
  const hasil = sah
    ? baris
        .map((b) => ({
          b,
          price: ubahHarga(b.price, atur),
          price_max: b.price_max === null ? null : ubahHarga(b.price_max, atur),
        }))
        .filter((h) => h.price !== h.b.price || h.price_max !== h.b.price_max)
    : [];
  const nol = hasil.filter((h) => h.price === 0).length;
  const janggal = hasil.filter((h) => promoJanggal({ ...h, normal_price: h.b.normal_price })).length;

  return (
    <Dialog open onOpenChange={(o) => !o && tutup()}>
      <DialogContent className="flex max-h-[92dvh] flex-col sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ubah {baris.length} harga sekaligus</DialogTitle>
          <DialogDescription>
            Harga normal tidak ikut berubah. Periksa pratinjaunya sebelum menyimpan.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Pilih label="Arah" nilai={arah} ubah={setArah} opsi={{ naik: 'Naik', turun: 'Turun' }} />
          <Pilih label="Cara" nilai={mode} ubah={setMode} opsi={{ persen: 'Persen', nominal: 'Rupiah' }} />
          <div className="grid gap-1.5">
            <Label htmlFor="nilai-massal">{mode === 'persen' ? 'Persen' : 'Rupiah'}</Label>
            <Input
              id="nilai-massal"
              inputMode="decimal"
              placeholder={mode === 'persen' ? '10' : '25000'}
              value={ketikan}
              onChange={(e) => setKetikan(e.target.value)}
            />
          </div>
          <Pilih
            label="Bulatkan ke"
            nilai={pembulatan}
            ubah={setPembulatan}
            opsi={{ '1': 'Tidak', '1000': 'Ribuan', '5000': '5 ribuan', '10000': '10 ribuan' }}
          />
        </div>
        <div
          className="min-h-0 flex-1 overflow-y-auto rounded-md border"
          tabIndex={0}
          role="region"
          aria-label="Pratinjau harga baru"
        >
          {hasil.length === 0 ? (
            <p className="p-4 text-muted-foreground">
              {sah
                ? 'Tidak ada harga yang berubah setelah dibulatkan.'
                : 'Isi angkanya untuk melihat pratinjau.'}
            </p>
          ) : (
            <ul className="divide-y">
              {hasil.map((h) => (
                <li key={h.b.id} className="flex flex-wrap justify-between gap-x-4 px-3 py-2">
                  <span>{h.b.nama}</span>
                  <span className="tabular-nums">
                    <s className="text-muted-foreground">{formatHarga(h.b)}</s>{' '}
                    <strong>{formatHarga(h)}</strong>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {(nol > 0 || janggal > 0) && (
          <p
            role="status"
            className="rounded-md border border-amber-700/40 bg-amber-50 px-3 py-2 text-sm text-amber-950"
          >
            {nol > 0 && `${nol} harga menjadi Rp0. `}
            {janggal > 0 && `${janggal} harga tidak lagi lebih murah dari harga normalnya.`}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={tutup}>
            Batal
          </Button>
          <Button
            disabled={hasil.length === 0 || simpan.isPending}
            onClick={() =>
              simpan.mutate(
                hasil.map((h) => ({ table: h.b.table, id: h.b.id, price: h.price, price_max: h.price_max })),
                { onSuccess: tutup },
              )
            }
          >
            {simpan.isPending ? 'Menyimpan...' : `Simpan ${hasil.length} harga`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Pilih<T extends string>({
  label,
  nilai,
  ubah,
  opsi,
}: {
  label: string;
  nilai: T;
  ubah: (v: T) => void;
  opsi: Record<T, string>;
}) {
  const id = `massal-${label.replace(/\W/g, '')}`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={nilai} onValueChange={(v) => ubah(v as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.entries(opsi) as [T, string][]).map(([v, t]) => (
            <SelectItem key={v} value={v}>
              {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

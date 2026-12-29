import { memo } from 'react';
import { EllipsisVertical, EyeOff, TriangleAlert } from 'lucide-react';
import { promoJanggal } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import type { BarisHarga } from './baris';
import { SelHarga } from './SelHarga';

export type AksiBaris = 'edit' | 'treatment' | 'tambah-varian' | 'duplikat' | 'naik' | 'turun' | 'hapus';
export type KolomHarga = 'price' | 'price_max' | 'normal_price';

interface Props {
  baris: BarisHarga[];
  terpilih: ReadonlySet<string>;
  pilih: (id: string, ya: boolean) => void;
  pilihSemua: (ya: boolean) => void;
  ubahHarga: (b: BarisHarga, kolom: KolomHarga, n: number | null) => void;
  ubahTerbit: (b: BarisHarga, ya: boolean) => void;
  aksi: (b: BarisHarga, a: AksiBaris) => void;
  bisaUrut: boolean;
}

const periksa = (b: BarisHarga, kolom: KolomHarga) => (n: number | null) => {
  const price = kolom === 'price' ? (n ?? 0) : b.price;
  const maks = kolom === 'price_max' ? n : b.price_max;
  return kolom !== 'normal_price' && maks !== null && maks < price
    ? 'Harga tertinggi harus di atas harga terendah.'
    : null;
};

/** Lebar: tabel. HP: tiap baris menjadi kartu lewat CSS, supaya tidak perlu digeser ke samping. */
export function TabelHarga(p: Props) {
  const semua = p.baris.length > 0 && p.baris.every((b) => p.terpilih.has(b.id));
  return (
    <div className="rounded-lg border bg-card">
      <table className="block w-full lg:table">
        <thead className="hidden text-left text-sm text-muted-foreground lg:table-header-group">
          <tr className="border-b">
            <th className="w-10 py-2 pl-4">
              <Checkbox
                checked={semua}
                onCheckedChange={(c) => p.pilihSemua(c === true)}
                aria-label="Pilih semua baris yang tampil"
              />
            </th>
            <th className="px-2 font-medium">Treatment</th>
            <th className="px-2 text-right font-medium">Harga</th>
            <th className="px-2 text-right font-medium">Tertinggi</th>
            <th className="px-2 text-right font-medium">Normal</th>
            <th className="px-2 font-medium">Tampil</th>
            <th className="w-12">
              <span className="sr-only">Menu</span>
            </th>
          </tr>
        </thead>
        <tbody className="block divide-y lg:table-row-group">
          {p.baris.map((b) => (
            <Baris key={b.id} b={b} dipilih={p.terpilih.has(b.id)} {...p} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Baris = memo(function Baris({ b, dipilih, ...p }: Props & { b: BarisHarga; dipilih: boolean }) {
  const harga = (kolom: KolomHarga, label: string) => (
    <SelHarga
      nilai={b[kolom]}
      label={`${label} ${b.nama}`}
      wajib={kolom === 'price'}
      periksa={periksa(b, kolom)}
      simpan={(n) => p.ubahHarga(b, kolom, n)}
    />
  );
  const sel = 'block lg:table-cell lg:px-2 lg:py-1.5 lg:align-top';
  const kecil = 'mb-0.5 block text-sm text-muted-foreground lg:hidden';
  return (
    <tr className="grid grid-cols-[auto_1fr_1fr_auto] gap-x-3 gap-y-2 p-3 lg:table-row lg:p-0">
      <td className={`${sel} pt-1 lg:pt-3.5 lg:pl-4`}>
        <Checkbox
          checked={dipilih}
          onCheckedChange={(c) => p.pilih(b.id, c === true)}
          aria-label={`Pilih ${b.nama}`}
        />
      </td>
      <td className={`${sel} col-span-2 lg:pt-3`}>
        <span className="font-medium">{b.nama}</span>
        {b.unit && <span className="text-muted-foreground"> per {b.unit}</span>}
        <span className="block text-sm text-muted-foreground">{b.kategori.name}</span>
        {b.needs_review && (
          <span className="mt-1 flex gap-1.5 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong className="font-medium">Perlu dicek:</strong> {b.needs_review}
            </span>
          </span>
        )}
        {promoJanggal(b) && (
          <span className="mt-1 flex gap-1.5 text-sm text-destructive">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            Harga tidak lebih murah dari harga normal.
          </span>
        )}
      </td>
      <td className={`${sel} col-span-2 col-start-1 row-start-2 lg:w-40`}>
        <span className={kecil}>Harga</span>
        {harga('price', 'Harga')}
      </td>
      <td className={`${sel} col-span-2 row-start-2 lg:w-40`}>
        <span className={kecil}>Tertinggi</span>
        {harga('price_max', 'Harga tertinggi')}
      </td>
      <td className={`${sel} col-span-2 col-start-1 row-start-3 lg:w-40`}>
        <span className={kecil}>Normal</span>
        {harga('normal_price', 'Harga normal')}
      </td>
      <td className={`${sel} col-span-2 row-start-3 lg:pt-3`}>
        <span className={kecil}>Tampil di situs</span>
        <span className="flex items-center gap-2 pt-1 lg:pt-0">
          <Switch
            checked={b.is_published}
            onCheckedChange={(ya) => p.ubahTerbit(b, ya)}
            aria-label={`Tampilkan ${b.nama} di situs`}
          />
          {b.tertutup && (
            <span title={b.tertutup} className="flex items-center gap-1 text-sm text-muted-foreground">
              <EyeOff className="size-4" aria-hidden />
              <span className="lg:sr-only">{b.tertutup}</span>
            </span>
          )}
        </span>
      </td>
      <td className={`${sel} col-start-4 row-start-1 lg:pr-3`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Menu ${b.nama}`}>
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => p.aksi(b, 'edit')}>
              Edit {b.paket ? 'paket' : 'harga ini'}
            </DropdownMenuItem>
            {b.treatment && (
              <>
                <DropdownMenuItem onSelect={() => p.aksi(b, 'treatment')}>
                  Edit nama & kategori treatment
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => p.aksi(b, 'tambah-varian')}>
                  Tambah area/varian
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem onSelect={() => p.aksi(b, 'duplikat')}>Duplikat</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!p.bisaUrut} onSelect={() => p.aksi(b, 'naik')}>
              Naikkan
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!p.bisaUrut} onSelect={() => p.aksi(b, 'turun')}>
              Turunkan
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => p.aksi(b, 'hapus')}>
              Hapus
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
});

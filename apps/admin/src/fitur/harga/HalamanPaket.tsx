import { useState } from 'react';
import { Copy, EllipsisVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatHarga } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { keSampah, simpanBaris, useAksi } from '@/lib/data';
import type { PetaTabel } from '@/lib/tipe';
import { useBarisHarga } from './baris';
import { awalPaket, PanelHarga, type Panel } from './PanelHarga';

type Paket = PetaTabel['packages'];

export function HalamanPaket() {
  const d = useBarisHarga();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [hapus, setHapus] = useState<Paket | null>(null);
  const terbit = useAksi(({ p, ya }: { p: Paket; ya: boolean }) =>
    simpanBaris('packages', p.id, { is_published: ya }),
  );
  const buang = useAksi((p: Paket) => keSampah('packages', p.id), {
    sukses: (p) => `${p.name} dipindah ke Sampah.`,
  });

  if (d.galat) return <Gagal galat={d.galat} ulang={d.ulang} />;
  if (d.memuat || !d.baris) return <Memuat />;
  const grup = d.kategori
    .filter((k) => k.kind === 'package')
    .map((k) => ({ k, isi: d.baris!.flatMap((b) => (b.paket && b.kategori.id === k.id ? [b.paket] : [])) }));

  return (
    <>
      <Judul
        teks="Paket"
        ket="Gabungan beberapa treatment dengan satu harga. Isi paket ikut tampil di situs."
      >
        <Button onClick={() => setPanel({ jenis: 'paket', id: null, awal: {} })}>
          <Plus /> Tambah paket
        </Button>
      </Judul>
      {grup.length === 0 && (
        <Kosong judul="Belum ada kategori paket">Buat dulu kategori berjenis Paket di menu Kategori.</Kosong>
      )}
      <div className="grid gap-8">
        {grup.map(({ k, isi }) => (
          <section key={k.id}>
            <h2 className="mb-2 text-lg font-semibold">
              {k.name}
              {!k.is_published && <span className="font-normal text-muted-foreground"> (disembunyikan)</span>}
            </h2>
            {isi.length === 0 ? (
              <Kosong judul="Belum ada paket di kategori ini" />
            ) : (
              <ul className="divide-y rounded-lg border bg-card">
                {isi.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-4 py-2">
                    <button
                      type="button"
                      className="min-w-0 flex-1 py-1 text-left hover:underline"
                      onClick={() => setPanel({ jenis: 'paket', id: p.id, awal: awalPaket(p) })}
                    >
                      <span className="flex flex-wrap justify-between gap-x-4 font-medium">
                        {p.name}
                        <span className="tabular-nums">{formatHarga(p)}</span>
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {(awalPaket(p).items as string[]).join(', ')}
                      </span>
                      {p.needs_review && (
                        <span className="block text-sm text-amber-900">Perlu dicek: {p.needs_review}</span>
                      )}
                    </button>
                    <Switch
                      checked={p.is_published}
                      aria-label={`Tampilkan ${p.name} di situs`}
                      onCheckedChange={(ya) => terbit.mutate({ p, ya })}
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Menu ${p.name}`}>
                          <EllipsisVertical />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() => setPanel({ jenis: 'paket', id: p.id, awal: awalPaket(p) })}
                        >
                          <Pencil /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() =>
                            setPanel({
                              jenis: 'paket',
                              id: null,
                              awal: { ...awalPaket(p), name: `${p.name} (salinan)`, is_published: false },
                            })
                          }
                        >
                          <Copy /> Duplikat
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => setHapus(p)}>
                          <Trash2 /> Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      {panel && (
        <PanelHarga
          key={panel.id ?? 'baru'}
          panel={panel}
          kategori={d.kategori}
          tutup={() => setPanel(null)}
          lanjut={setPanel}
        />
      )}
      <Konfirmasi
        buka={hapus !== null}
        tutup={() => setHapus(null)}
        judul={`Hapus ${hapus?.name ?? ''}?`}
        isi="Paketnya pindah ke Sampah dan bisa dipulihkan. Di situs baru hilang setelah kamu menerbitkan."
        aksi="Hapus"
        jalankan={() => hapus && buang.mutate(hapus)}
      />
    </>
  );
}

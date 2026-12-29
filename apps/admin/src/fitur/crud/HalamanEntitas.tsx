import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, EllipsisVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { normalkan } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { UjiTautan } from '@/fitur/konten/UjiTautan';
import { keSampah, simpanBaris, urutkan, useAksi, useTabel } from '@/lib/data';
import { useAlamatGambar } from '@/lib/gambar';
import type { Meta } from '@/lib/tipe';
import { FormKolom } from './FormKolom';
import type { Definisi, Nilai } from './kolom';

type Baris = Nilai & Meta;
type Panel = { awal: Nilai; id: string | null } | null;

export function HalamanEntitas({ def }: { def: Definisi }) {
  const q = useTabel(def.tabel);
  const [cari, setCari] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [hapus, setHapus] = useState<Baris | null>(null);
  const simpan = useAksi(
    ({ id, nilai }: { id: string | null; nilai: Nilai }) => simpanBaris(def.tabel, id, nilai),
    {
      sukses: `${def.satuan} tersimpan sebagai draf.`,
    },
  );
  const buang = useAksi((b: Baris) => keSampah(def.tabel, b.id), {
    sukses: (b) => `${def.nama(b)} dipindah ke Sampah.`,
  });
  const geser = useAksi((ids: string[]) => urutkan(def.tabel, ids));

  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  const semua = q.data as unknown as Baris[];
  const kunci = normalkan(cari);
  const tampil = semua.filter((b) => normalkan(`${def.nama(b)} ${def.rincian(b)}`).includes(kunci));

  const pindah = (i: number, arah: -1 | 1) => {
    const ids = semua.map((b) => b.id);
    [ids[i], ids[i + arah]] = [ids[i + arah]!, ids[i]!];
    geser.mutate(ids);
  };
  const gandakan = (b: Baris) =>
    setPanel({
      id: null,
      awal: {
        ...b,
        is_published: false,
        ...Object.fromEntries(
          (def.unik ?? []).map((k) => [
            k,
            k === 'name' || k === 'label' ? `${String(b[k])} (salinan)` : `${String(b[k])}-salinan`,
          ]),
        ),
      },
    });

  return (
    <>
      <Judul teks={def.judul} ket={def.ket}>
        <Button onClick={() => setPanel({ awal: def.awal, id: null })}>
          <Plus /> Tambah {def.satuan.toLowerCase()}
        </Button>
      </Judul>
      {semua.length === 0 ? (
        <Kosong judul={`Belum ada ${def.satuan.toLowerCase()}`}>{def.kosong}</Kosong>
      ) : (
        <>
          {semua.length > 6 && (
            <Input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder={`Cari ${def.satuan.toLowerCase()}`}
              aria-label={`Cari ${def.satuan.toLowerCase()}`}
              className="mb-4 max-w-sm bg-card"
            />
          )}
          {tampil.length === 0 && (
            <Kosong judul={`Tidak ada yang cocok dengan "${cari}"`}>Coba kata lain.</Kosong>
          )}
          <ul className="divide-y rounded-lg border bg-card empty:hidden">
            {tampil.map((b) => {
              const i = semua.indexOf(b);
              const nama = def.nama(b);
              return (
                <li key={b.id} className="flex items-center gap-3 px-3 py-2 sm:px-4">
                  {'image_path' in b && <Kecil path={b.image_path as string | null} />}
                  <button
                    type="button"
                    onClick={() => setPanel({ awal: b, id: b.id })}
                    className="min-w-0 flex-1 py-1 text-left hover:underline"
                  >
                    <span className="block font-medium wrap-break-word">{nama}</span>
                    <span className="block text-sm wrap-break-word text-muted-foreground">
                      {def.rincian(b)}
                    </span>
                  </button>
                  {def.tabel === 'links' && (
                    <UjiTautan jenis={String(b.kind)} nilai={String(b.value)} nama={nama} />
                  )}
                  <Switch
                    checked={b.is_published}
                    aria-label={`Tampilkan ${nama} di situs`}
                    onCheckedChange={(is_published) => simpan.mutate({ id: b.id, nilai: { is_published } })}
                  />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Menu ${nama}`}>
                        <EllipsisVertical />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => setPanel({ awal: b, id: b.id })}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => gandakan(b)}>
                        <Copy /> Duplikat
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled={i === 0 || kunci !== ''} onSelect={() => pindah(i, -1)}>
                        <ArrowUp /> Naikkan
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={i === semua.length - 1 || kunci !== ''}
                        onSelect={() => pindah(i, 1)}
                      >
                        <ArrowDown /> Turunkan
                      </DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onSelect={() => setHapus(b)}>
                        <Trash2 /> Hapus
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {panel && (
        <FormKolom
          judul={panel.id ? `Edit ${def.nama(panel.awal)}` : `Tambah ${def.satuan.toLowerCase()}`}
          skema={def.skema}
          kolom={def.kolom}
          awal={panel.awal}
          baru={panel.id === null}
          tutup={() => setPanel(null)}
          simpan={(nilai) => simpan.mutateAsync({ id: panel.id, nilai })}
        />
      )}
      <Konfirmasi
        buka={hapus !== null}
        tutup={() => setHapus(null)}
        judul={`Hapus ${hapus ? def.nama(hapus) : ''}?`}
        isi="Datanya pindah ke Sampah dan bisa dipulihkan. Di situs baru hilang setelah kamu menerbitkan."
        aksi="Hapus"
        jalankan={() => hapus && buang.mutate(hapus)}
      />
    </>
  );
}

function Kecil({ path }: { path: string | null }) {
  const { data } = useAlamatGambar(path);
  return (
    <span className="h-14 w-11 shrink-0 overflow-hidden rounded bg-muted">
      {data && <img src={data} alt="" className="size-full object-cover" />}
    </span>
  );
}

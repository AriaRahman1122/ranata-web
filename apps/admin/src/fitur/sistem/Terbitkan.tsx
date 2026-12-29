import { useState } from 'react';
import { formatHarga, formatSatuan, type Perbedaan, type PublicContent } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { panggilFungsi, useAksi, useDraf, usePekerjaan } from '@/lib/data';
import { StatusPekerjaan } from './StatusPekerjaan';

const JENIS = { baru: 'Ditambah', berubah: 'Diubah', hilang: 'Hilang dari situs' } as const;

export function Terbitkan() {
  const draf = useDraf();
  const kerja = usePekerjaan();
  const [tanya, setTanya] = useState(false);
  const terbit = useAksi(() => panggilFungsi('terbitkan'), {
    sukses: 'Penerbitan dimulai. Biasanya selesai dalam beberapa menit.',
    kunci: [['draf'], ['pekerjaan']],
  });

  if (draf.isPending || kerja.isPending) return <Memuat />;
  if (draf.isError) return <Gagal galat={draf.error} ulang={() => void draf.refetch()} />;
  if (kerja.isError) return <Gagal galat={kerja.error} ulang={() => void kerja.refetch()} />;
  const { perbedaan, draf: isi, pernahTerbit } = draf.data;
  const akhir = kerja.data[0];
  const berjalan = akhir?.status === 'menunggu' || akhir?.status === 'membangun';
  // Isi sudah dipotret saat tombol ditekan, jadi penerbitan yang gagal tidak menyisakan perbedaan.
  const bisaUlang = akhir?.status === 'gagal';

  return (
    <>
      <Judul
        teks="Pratinjau & terbitkan"
        ket="Periksa perubahannya, lalu terbitkan supaya terlihat pengunjung."
      >
        <Button
          size="lg"
          disabled={berjalan || terbit.isPending || (perbedaan.length === 0 && !bisaUlang)}
          onClick={() => setTanya(true)}
        >
          {berjalan || terbit.isPending ? 'Sedang diproses...' : 'Terbitkan sekarang'}
        </Button>
      </Judul>
      {akhir && (
        <section
          aria-label="Penerbitan terakhir"
          aria-live="polite"
          className="mb-6 rounded-lg border bg-card p-4"
        >
          <StatusPekerjaan p={akhir} />
        </section>
      )}
      <Tabs defaultValue="perubahan">
        <TabsList>
          <TabsTrigger value="perubahan">Perubahan ({perbedaan.length})</TabsTrigger>
          <TabsTrigger value="pratinjau">Daftar harga</TabsTrigger>
          <TabsTrigger value="riwayat">Riwayat terbit</TabsTrigger>
        </TabsList>
        <TabsContent value="perubahan" className="mt-4">
          {!pernahTerbit && (
            <p className="mb-4 rounded-md bg-secondary px-4 py-3">
              Situs belum pernah diterbitkan dari admin, jadi semua isi dihitung baru.
            </p>
          )}
          {perbedaan.length === 0 ? (
            <Kosong judul="Tidak ada yang perlu diterbitkan">
              Isi situs sudah sama dengan data di admin.
            </Kosong>
          ) : (
            <DaftarPerbedaan isi={perbedaan} />
          )}
        </TabsContent>
        <TabsContent value="pratinjau" className="mt-4">
          <PratinjauHarga isi={isi} />
        </TabsContent>
        <TabsContent value="riwayat" className="mt-4">
          {kerja.data.length === 0 ? (
            <Kosong judul="Belum pernah menerbitkan" />
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {kerja.data.map((p) => (
                <li key={p.id} className="p-4">
                  <StatusPekerjaan p={p} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
      <Konfirmasi
        buka={tanya}
        tutup={() => setTanya(false)}
        judul={
          bisaUlang && perbedaan.length === 0
            ? 'Terbitkan ulang?'
            : `Terbitkan ${perbedaan.length} perubahan?`
        }
        isi="Situs dibangun ulang dan perubahannya terlihat semua pengunjung."
        aksi="Terbitkan"
        jalankan={() => terbit.mutate()}
      />
    </>
  );
}

const DaftarPerbedaan = ({ isi }: { isi: Perbedaan[] }) => (
  <ul className="divide-y rounded-lg border bg-card">
    {isi.map((p) => (
      <li key={p.kunci} className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_auto]">
        <p>
          <span className="font-medium">{p.nama}</span>{' '}
          <span className="text-muted-foreground">di {p.bagian}</span>
        </p>
        <p className={p.jenis === 'hilang' ? 'text-destructive' : 'text-muted-foreground'}>
          {JENIS[p.jenis]}
        </p>
        {p.rincian.map((r) => (
          <p key={r.label} className="wrap-break-word sm:col-span-2">
            {r.label}: <s className="text-muted-foreground">{r.lama}</s> menjadi{' '}
            <strong className="font-medium">{r.baru}</strong>
          </p>
        ))}
      </li>
    ))}
  </ul>
);

const PratinjauHarga = ({ isi }: { isi: PublicContent }) => (
  <div className="grid gap-6 rounded-lg border bg-cream p-5 lg:columns-2 lg:block lg:gap-10">
    {isi.categories.map((k) => (
      <section key={k.slug} className="break-inside-avoid lg:mb-6">
        <h2 className="mb-1 text-lg font-semibold">{k.name}</h2>
        <ul>
          {[
            ...k.treatments.flatMap((t) =>
              t.variants.map((v) => ({ ...v, nama: v.label ? `${t.name}, ${v.label}` : t.name })),
            ),
            ...k.packages.map((p) => ({ ...p, nama: p.name, unit: null })),
          ].map((b) => (
            <li key={b.id} className="flex justify-between gap-4 border-b py-1">
              <span>{b.nama}</span>
              <span className="text-right tabular-nums">
                {formatHarga(b)} {formatSatuan(b.unit)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

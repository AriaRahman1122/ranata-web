import { useDeferredValue, useMemo, useState } from 'react';
import { Download, Plus, SlidersHorizontal, Upload } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { buatCsv, cocok, normalkan, promoJanggal, siapkanKueri } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { keSampah, simpanBaris, simpanHarga, urutkan, useAksi } from '@/lib/data';
import { useBarisHarga, type BarisHarga } from './baris';
import { ImporCsv } from './ImporCsv';
import { awalPaket, panelEdit, PanelHarga, type Panel } from './PanelHarga';
import { TabelHarga, type AksiBaris, type KolomHarga } from './TabelHarga';
import { UbahMassal } from './UbahMassal';

const STATUS: Record<string, { label: string; lolos: (b: BarisHarga) => boolean }> = {
  semua: { label: 'Semua status', lolos: () => true },
  tampil: { label: 'Tampil di situs', lolos: (b) => b.is_published && !b.tertutup },
  sembunyi: { label: 'Disembunyikan', lolos: (b) => !b.is_published || b.tertutup !== null },
  cek: { label: 'Perlu dicek', lolos: (b) => b.needs_review !== null },
  janggal: { label: 'Harga di atas normal', lolos: promoJanggal },
};

const PILIH = 'h-9 rounded-md border border-input bg-card px-3 pointer-coarse:h-11';

export function HalamanHarga() {
  const d = useBarisHarga();
  const [param, setParam] = useSearchParams();
  const [cari, setCari] = useState(param.get('q') ?? '');
  const [terpilih, setTerpilih] = useState<ReadonlySet<string>>(new Set());
  const [panel, setPanel] = useState<Panel | null>(null);
  const [hapus, setHapus] = useState<BarisHarga | null>(null);
  const [dialog, setDialog] = useState<'massal' | 'impor' | null>(null);

  const kategori = param.get('kategori') ?? '';
  const status = param.get('status') ?? 'semua';
  const kueri = useDeferredValue(cari);
  const tampil = useMemo(() => {
    const alt = siapkanKueri(kueri, []);
    const lolos = (STATUS[status] ?? STATUS.semua!).lolos;
    return (d.baris ?? []).filter(
      (b) =>
        (!kategori || b.category_slug === kategori) &&
        lolos(b) &&
        cocok(alt, normalkan(`${b.nama} ${b.kategori.name}`)),
    );
  }, [d.baris, kategori, status, kueri]);

  const ubahHarga = useAksi(
    ({ b, kolom, n }: { b: BarisHarga; kolom: KolomHarga; n: number | null }) =>
      simpanHarga([
        {
          table: b.table,
          id: b.id,
          price: b.price,
          price_max: b.price_max,
          normal_price: b.normal_price,
          [kolom]: n,
        },
      ]),
    { sukses: ({ b }) => `Harga ${b.nama} tersimpan sebagai draf.` },
  );
  const terbit = useAksi(
    ({ b, ya }: { b: BarisHarga; ya: boolean }) => simpanBaris(b.table, b.id, { is_published: ya }),
    {
      sukses: ({ b, ya }) => `${b.nama} akan ${ya ? 'tampil' : 'disembunyikan'} setelah diterbitkan.`,
    },
  );
  const buang = useAksi((b: BarisHarga) => keSampah(b.table, b.id), {
    sukses: (b) => `${b.nama} dipindah ke Sampah.`,
  });
  const geser = useAksi(
    ({ tabel, ids }: { tabel: 'treatments' | 'treatment_variants' | 'packages'; ids: string[] }) =>
      urutkan(tabel, ids),
  );

  if (d.galat) return <Gagal galat={d.galat} ulang={d.ulang} />;
  if (d.memuat || !d.baris) return <Memuat />;
  const semua = d.baris;

  const saring = (k: string, v: string) =>
    setParam(
      (p) => {
        if (v && v !== 'semua') p.set(k, v);
        else p.delete(k);
        return p;
      },
      { replace: true },
    );

  /** Varian bergeser di dalam treatment-nya; treatment satu harga bergeser di dalam kategorinya. */
  const pindah = (b: BarisHarga, arah: -1 | 1) => {
    const varian = semua.filter((x) => x.treatment && x.treatment.id === b.treatment?.id);
    const tabel = b.paket ? 'packages' : varian.length > 1 ? 'treatment_variants' : 'treatments';
    const sekategori = semua.filter((x) => x.kategori.id === b.kategori.id);
    const ids = b.paket
      ? sekategori.map((x) => x.id)
      : varian.length > 1
        ? varian.map((x) => x.id)
        : [...new Set(sekategori.flatMap((x) => (x.treatment ? [x.treatment.id] : [])))];
    const i = ids.indexOf(tabel === 'treatments' ? b.treatment!.id : b.id);
    if (!ids[i + arah]) return;
    [ids[i], ids[i + arah]] = [ids[i + arah]!, ids[i]!];
    geser.mutate({ tabel, ids });
  };

  const aksi = (b: BarisHarga, a: AksiBaris) => {
    if (a === 'edit') setPanel(panelEdit(b));
    else if (a === 'treatment')
      setPanel({ jenis: 'treatment', id: b.treatment!.id, awal: { ...b.treatment } });
    else if (a === 'tambah-varian')
      setPanel({ jenis: 'varian', id: null, treatment: b.treatment!, awal: { unit: b.unit } });
    else if (a === 'duplikat') {
      setPanel(
        b.paket
          ? {
              jenis: 'paket',
              id: null,
              awal: { ...awalPaket(b.paket), name: `${b.name} (salinan)`, is_published: false },
            }
          : {
              jenis: 'varian',
              id: null,
              treatment: b.treatment!,
              awal: { ...b.varian, label: `${b.label ?? b.name} (salinan)`, is_published: false },
            },
      );
    } else if (a === 'hapus') setHapus(b);
    else pindah(b, a === 'naik' ? -1 : 1);
  };

  const ekspor = () => {
    const url = URL.createObjectURL(new Blob([buatCsv(tampil)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `harga-ranata-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const dipilih = semua.filter((b) => terpilih.has(b.id));

  return (
    <>
      <Judul
        teks="Treatment & harga"
        ket="Ketik langsung di kolom harga, lalu Enter. Perubahan disimpan sebagai draf sampai kamu menerbitkannya."
      >
        <Button onClick={() => setPanel({ jenis: 'treatment', id: null, awal: {} })}>
          <Plus /> Tambah treatment
        </Button>
        <Button variant="outline" onClick={() => setDialog('massal')}>
          <SlidersHorizontal /> Ubah massal
        </Button>
        <Button variant="outline" onClick={ekspor}>
          <Download /> {tampil.length === semua.length ? 'Ekspor' : `Ekspor ${tampil.length} harga`}
        </Button>
        <Button variant="outline" onClick={() => setDialog('impor')}>
          <Upload /> Impor
        </Button>
      </Judul>

      <div className="mb-3 flex flex-wrap gap-2">
        <Input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari treatment"
          aria-label="Cari treatment"
          className="w-full bg-card sm:w-64"
        />
        <select
          className={`${PILIH} min-w-0 flex-1 sm:flex-none`}
          aria-label="Saring kategori"
          value={kategori}
          onChange={(e) => saring('kategori', e.target.value)}
        >
          <option value="">Semua kategori</option>
          {d.kategori.map((k) => (
            <option key={k.id} value={k.slug}>
              {k.name}
            </option>
          ))}
        </select>
        <select
          className={`${PILIH} min-w-0 flex-1 sm:flex-none`}
          aria-label="Saring status"
          value={status}
          onChange={(e) => saring('status', e.target.value)}
        >
          {Object.entries(STATUS).map(([k, s]) => (
            <option key={k} value={k}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-sm text-muted-foreground" role="status">
        {tampil.length} dari {semua.length} harga
        {dipilih.length > 0 && (
          <>
            , {dipilih.length} dipilih.{' '}
            <button
              type="button"
              className="text-primary underline underline-offset-4"
              onClick={() => setTerpilih(new Set())}
            >
              Lepas pilihan
            </button>
          </>
        )}
      </p>

      {tampil.length === 0 ? (
        <Kosong judul="Tidak ada harga yang cocok">Ubah kata pencarian atau saringannya.</Kosong>
      ) : (
        <TabelHarga
          baris={tampil}
          terpilih={terpilih}
          pilih={(id, ya) =>
            setTerpilih((s) => {
              const baru = new Set(s);
              if (ya) baru.add(id);
              else baru.delete(id);
              return baru;
            })
          }
          pilihSemua={(ya) => setTerpilih(new Set(ya ? tampil.map((b) => b.id) : []))}
          ubahHarga={(b, kolom, n) => ubahHarga.mutate({ b, kolom, n })}
          ubahTerbit={(b, ya) => terbit.mutate({ b, ya })}
          aksi={aksi}
          bisaUrut={cari === '' && status === 'semua'}
        />
      )}

      {panel && (
        <PanelHarga
          key={`${panel.jenis}-${panel.id ?? 'baru'}`}
          panel={panel}
          kategori={d.kategori}
          tutup={() => setPanel(null)}
          lanjut={setPanel}
        />
      )}
      {dialog === 'massal' && (
        <UbahMassal baris={dipilih.length > 0 ? dipilih : tampil} tutup={() => setDialog(null)} />
      )}
      {dialog === 'impor' && <ImporCsv baris={semua} kategori={d.kategori} tutup={() => setDialog(null)} />}
      <Konfirmasi
        buka={hapus !== null}
        tutup={() => setHapus(null)}
        judul={`Hapus ${hapus?.nama ?? ''}?`}
        isi="Harganya pindah ke Sampah dan bisa dipulihkan. Di situs baru hilang setelah kamu menerbitkan."
        aksi="Hapus"
        jalankan={() => hapus && buang.mutate(hapus)}
      />
    </>
  );
}

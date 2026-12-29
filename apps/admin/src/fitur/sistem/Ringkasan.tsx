import { Building2, ChevronRight, Clock, Link2, ShoppingBag, Tags } from 'lucide-react';
import { Link } from 'react-router';
import { formatWaktu } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { useProfil } from '@/fitur/auth/sesi';
import { useBarisHarga } from '@/fitur/harga/baris';
import { useDenyut, useDraf, usePekerjaan } from '@/lib/data';
import { StatusPekerjaan } from './StatusPekerjaan';

const CEPAT = [
  { ikon: Tags, t: 'Ubah harga', ket: 'Ketik langsung di tabel', ke: '/harga' },
  { ikon: ShoppingBag, t: 'Atur produk', ket: 'Foto, isi, tautan Shopee', ke: '/produk' },
  { ikon: Link2, t: 'Ganti kontak', ket: 'WhatsApp dan media sosial', ke: '/tautan' },
  { ikon: Clock, t: 'Atur jam buka', ket: 'Alamat dan jadwal klinik', ke: '/lokasi' },
  { ikon: Building2, t: 'Ubah profil', ket: 'Teks tentang perusahaan', ke: '/profil' },
];

export function Ringkasan() {
  const profil = useProfil();
  const harga = useBarisHarga();
  const draf = useDraf();
  const kerja = usePekerjaan();
  const denyut = useDenyut();

  if (harga.galat) return <Gagal galat={harga.galat} ulang={harga.ulang} />;
  if (harga.memuat || !harga.baris) return <Memuat />;
  const b = harga.baris;
  const tampil = b.filter((x) => x.is_published && !x.tertutup);
  const cek = b.filter((x) => x.needs_review);
  const tayang = kerja.data?.find((p) => p.status === 'tayang');
  const jumlahDraf = draf.data?.perbedaan.length;
  const diam = denyut.data ?? 0;

  return (
    <>
      <Judul
        teks={`Halo, ${profil.data?.full_name.split(' ')[0] ?? ''}`}
        ket="Ubah data di menu, periksa di Pratinjau, lalu terbitkan."
      />
      {diam > 6 && (
        <p
          role="status"
          className="mb-6 rounded-md border border-amber-700/40 bg-amber-50 px-4 py-3 text-amber-950"
        >
          Penjaga database sudah {diam} hari tidak jalan. Situs tetap aman, tetapi admin bisa terjeda. Minta
          pengelola teknis mengecek workflow &quot;Jaga&quot; di GitHub.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold">
            {jumlahDraf === undefined
              ? 'Menghitung perubahan...'
              : jumlahDraf === 0
                ? 'Semua perubahan sudah tayang'
                : `${jumlahDraf} perubahan belum tayang`}
          </h2>
          <p className="mt-1 mb-5 text-muted-foreground">
            {tayang
              ? `Terakhir tayang ${formatWaktu(tayang.finished_at ?? tayang.created_at)}.`
              : 'Belum pernah diterbitkan dari admin.'}
          </p>
          <Button asChild size="lg">
            <Link to="/terbitkan">Periksa & terbitkan</Link>
          </Button>
          {kerja.data?.[0] && kerja.data[0].status !== 'tayang' && (
            <div className="mt-6 border-t pt-4" aria-live="polite">
              <StatusPekerjaan p={kerja.data[0]} />
            </div>
          )}
        </section>
        <section className="rounded-lg border bg-card p-6">
          <h2 className="mb-2 text-lg font-semibold">Isi daftar harga</h2>
          <dl className="divide-y">
            {[
              { t: 'Harga tampil di situs', n: tampil.length, ke: '/harga?status=tampil' },
              { t: 'Harga disembunyikan', n: b.length - tampil.length, ke: '/harga?status=sembunyi' },
              {
                t: 'Kategori tampil',
                n: harga.kategori.filter((k) => k.is_published).length,
                ke: '/kategori',
              },
              { t: 'Harga perlu dicek', n: cek.length, ke: '/harga?status=cek' },
            ].map((x) => (
              <div key={x.t} className="flex items-center justify-between py-2">
                <dt>
                  <Link
                    to={x.ke}
                    className="inline-flex min-h-7 items-center underline decoration-taupe underline-offset-4 pointer-coarse:min-h-11"
                  >
                    {x.t}
                  </Link>
                </dt>
                <dd className="font-semibold tabular-nums">{x.n}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="mt-6" aria-labelledby="cepat">
        <h2 id="cepat" className="mb-3 text-lg font-semibold">
          Mau mengerjakan apa?
        </h2>
        <ul className="grid overflow-hidden rounded-lg border bg-card max-sm:divide-y sm:grid-cols-2 xl:grid-cols-5 xl:divide-x">
          {CEPAT.map((c) => (
            <li key={c.ke}>
              <Link
                to={c.ke}
                className="flex h-full items-center gap-3 px-4 py-4 hover:bg-accent xl:items-start"
              >
                <c.ikon className="size-5 shrink-0 text-primary xl:mt-0.5" aria-hidden />
                <span>
                  <span className="block font-semibold">{c.t}</span>
                  <span className="block text-sm text-muted-foreground">{c.ket}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {cek.length > 0 && (
        <section className="mt-6 rounded-lg border bg-card p-6">
          <h2 className="mb-1 text-lg font-semibold">Harga yang perlu dicek</h2>
          <p className="mb-3 text-muted-foreground">Setelah pasti, hapus catatannya di form harga.</p>
          <ul className="divide-y">
            {cek.slice(0, 6).map((x) => (
              <li key={x.id}>
                <Link
                  to={`/harga?status=cek&q=${encodeURIComponent(x.nama)}`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-accent"
                >
                  <span>
                    <span className="block font-medium">{x.nama}</span>
                    <span className="block text-sm text-muted-foreground">{x.needs_review}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          {cek.length > 6 && (
            <Link
              to="/harga?status=cek"
              className="mt-3 inline-block py-2 text-primary underline underline-offset-4"
            >
              Lihat semua ({cek.length})
            </Link>
          )}
        </section>
      )}
    </>
  );
}

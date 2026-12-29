import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { Link } from 'react-router';
import { normalkan } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { GambarBertanda } from './GambarBertanda';
import { GAMBAR, type Langkah, type Topik } from './topik';

interface Props {
  topik: Topik[];
  kini: string;
  pilih: (id: string) => void;
  tutup: () => void;
}

const isiTopik = (t: Topik) =>
  normalkan([t.judul, t.ringkas, ...t.langkah.flatMap((l) => [l.judul, l.teks]), ...t.tips].join(' '));

/** Daftar topik di kiri, penjelasan bergambar di kanan. Di HP daftarnya menjadi pilihan di atas. */
export function JendelaPanduan({ topik, kini, pilih, tutup }: Props) {
  const [cari, setCari] = useState('');
  const isi = useRef<HTMLDivElement>(null);
  const aktif = topik.find((t) => t.id === kini) ?? topik[0]!;
  const kata = normalkan(cari).split(' ').filter(Boolean);
  const cocok = topik.filter((t) => kata.every((k) => isiTopik(t).includes(k)));

  useEffect(() => {
    isi.current?.scrollTo({ top: 0 });
  }, [aktif.id]);

  return (
    <Dialog open onOpenChange={(b) => !b && tutup()}>
      <DialogContent className="flex h-[min(94dvh,60rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[min(95vw,76rem)]">
        <DialogHeader className="border-b px-5 py-4 pr-14 text-left">
          <DialogTitle className="text-xl">Panduan admin</DialogTitle>
          <DialogDescription>Cara memakai setiap halaman, dengan gambar.</DialogDescription>
        </DialogHeader>
        <div className="border-b px-5 py-3 md:hidden">
          <label htmlFor="topik-panduan" className="mb-1.5 block text-sm font-medium">
            Topik
          </label>
          <select
            id="topik-panduan"
            value={aktif.id}
            onChange={(e) => pilih(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-card px-3"
          >
            {topik.map((t) => (
              <option key={t.id} value={t.id}>
                {t.judul}
              </option>
            ))}
          </select>
        </div>
        <div className="grid min-h-0 flex-1 md:grid-cols-[15.5rem_minmax(0,1fr)]">
          <div className="hidden min-h-0 flex-col gap-3 border-r bg-sand/50 p-4 md:flex">
            <Input
              type="search"
              aria-label="Cari di panduan"
              placeholder="Cari di panduan"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
            />
            <nav aria-label="Topik panduan" className="min-h-0 overflow-y-auto">
              {cocok.length === 0 && <p className="px-3 text-sm">Tidak ada topik yang cocok.</p>}
              <ul>
                {cocok.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      aria-current={t.id === aktif.id ? 'true' : undefined}
                      onClick={() => pilih(t.id)}
                      className={cn(
                        'min-h-9 w-full rounded-md px-3 py-1.5 text-left hover:bg-cream/70 pointer-coarse:min-h-11',
                        t.id === aktif.id && 'bg-cream font-semibold text-primary hover:bg-cream',
                      )}
                    >
                      {t.judul}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div
            ref={isi}
            // Penjelasan panjang bisa digulir dengan tombol panah.
            tabIndex={0}
            role="region"
            aria-label={`Panduan ${aktif.judul}`}
            className="min-h-0 overflow-y-auto px-5 py-5 outline-offset-[-3px] md:px-7"
          >
            <Artikel key={aktif.id} topik={aktif} tutup={tutup} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Artikel({ topik, tutup }: { topik: Topik; tutup: () => void }) {
  const gambar = GAMBAR[topik.id] ?? [];
  const langkah = new Map(topik.langkah.map((l, i) => [l.id, { ...l, nomor: i + 1 }]));
  return (
    <article className="grid gap-7">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-72">
          <h3 className="text-xl font-semibold">{topik.judul}</h3>
          <p className="mt-1 max-w-prose text-muted-foreground">{topik.ringkas}</p>
        </div>
        {topik.ke && (
          <Button asChild variant="outline" className="pointer-coarse:min-h-11">
            <Link to={topik.ke} onClick={tutup}>
              Buka halaman ini <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
      </header>
      {gambar.map((g) => (
        <Bagian
          key={g.berkas}
          gambar={g}
          judul={topik.judul}
          langkah={g.tanda.flatMap((t) => langkah.get(t.id) ?? [])}
        />
      ))}
      <section className="rounded-md bg-muted p-4">
        <h4 className="flex items-center gap-2 font-semibold">
          <Lightbulb className="size-4" aria-hidden /> Perlu diingat
        </h4>
        <ul className="mt-2 grid max-w-prose list-disc gap-1.5 pl-5">
          {topik.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

interface BagianProps {
  gambar: (typeof GAMBAR)[string][number];
  judul: string;
  langkah: (Langkah & { nomor: number })[];
}

/** Satu gambar dan langkahnya. Menunjuk salah satu menyorot pasangannya. */
function Bagian({ gambar, judul, langkah }: BagianProps) {
  const [sorot, setSorot] = useState<string | null>(null);
  return (
    <div className="grid gap-4">
      <GambarBertanda
        gambar={gambar}
        alt={`Tampilan ${judul} di admin, dengan ${langkah.length} bagian bernomor yang dijelaskan di bawah`}
        label={`Gambar langkah ${langkah.map((l) => l.nomor).join(', ')}`}
        nomor={(id) => langkah.find((l) => l.id === id)?.nomor ?? 0}
        sorot={sorot}
        ubahSorot={setSorot}
      />
      <ol className="grid gap-x-6 gap-y-1 lg:grid-cols-2">
        {langkah.map((l) => (
          <li
            key={l.id}
            value={l.nomor}
            onPointerEnter={() => setSorot(l.id)}
            onPointerLeave={() => setSorot(null)}
            className={cn('flex gap-3 rounded-md p-2', sorot === l.id && 'bg-muted')}
          >
            <span
              aria-hidden
              className="grid size-6 shrink-0 place-items-center rounded-full bg-tanda text-sm font-bold text-white tabular-nums"
            >
              {l.nomor}
            </span>
            <div className="min-w-0">
              <h4 className="font-semibold">{l.judul}</h4>
              <p className="text-muted-foreground">{l.teks}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

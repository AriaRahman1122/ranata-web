import { cn } from '@/lib/utils';
import type { Gambar } from './topik';

const berkas = import.meta.glob<string>('./gambar/*.webp', { eager: true, query: '?url', import: 'default' });
const JARAK = 4;
const JARI = 12;
/** Nomor digeser keluar sudut kotak supaya tidak menutupi huruf pertama isinya. */
const GESER = 11;

interface Props {
  gambar: Gambar;
  alt: string;
  label: string;
  nomor: (id: string) => number;
  sorot: string | null;
  ubahSorot: (id: string | null) => void;
}

/** Tangkapan layar dengan kotak bernomor. Di HP gambarnya bisa digeser, supaya tulisannya tetap terbaca. */
export function GambarBertanda({ gambar: g, alt, label, nomor, sorot, ubahSorot }: Props) {
  const batas = (n: number, maks: number) => Math.min(maks - JARI - 1, Math.max(JARI + 1, n));
  return (
    <div className="overflow-x-auto rounded-md border bg-muted" tabIndex={0} role="region" aria-label={label}>
      <div className="relative mx-auto" style={{ maxWidth: g.lebar, minWidth: Math.min(600, g.lebar) }}>
        <img
          src={berkas[`./gambar/${g.berkas}`]}
          alt={alt}
          width={g.lebar}
          height={g.tinggi}
          className="block h-auto w-full"
        />
        <svg viewBox={`0 0 ${g.lebar} ${g.tinggi}`} aria-hidden className="absolute inset-0 size-full">
          {g.tanda.map((t) => (
            <rect
              key={t.id}
              x={t.x - JARAK}
              y={t.y - JARAK}
              width={t.w + JARAK * 2}
              height={t.h + JARAK * 2}
              rx={8}
              strokeWidth={t.id === sorot ? 4 : 2.5}
              className={cn('stroke-tanda', t.id === sorot ? 'fill-tanda/15' : 'fill-transparent')}
            />
          ))}
          {/* Nomor digambar terakhir supaya tidak terpotong kotak lain. */}
          {g.tanda.map((t) => {
            const x = batas(t.x - GESER, g.lebar);
            const y = batas(t.y - GESER, g.tinggi);
            return (
              <g key={t.id} onPointerEnter={() => ubahSorot(t.id)} onPointerLeave={() => ubahSorot(null)}>
                <circle cx={x} cy={y} r={JARI} strokeWidth={2} className="fill-tanda stroke-white" />
                <text x={x} y={y} dy="0.35em" textAnchor="middle" className="fill-white text-sm font-bold">
                  {nomor(t.id)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

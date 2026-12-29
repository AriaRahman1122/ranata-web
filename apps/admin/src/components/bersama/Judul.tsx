import type { ReactNode } from 'react';
import { TombolPanduanHalaman } from '@/fitur/panduan/Panduan';

export function Judul({ teks, ket, children }: { teks: string; ket?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <div className="flex flex-wrap items-center gap-x-2">
          <h1 className="text-2xl font-semibold tracking-tight">{teks}</h1>
          <TombolPanduanHalaman />
        </div>
        {ket && <p className="mt-1 max-w-prose text-muted-foreground">{ket}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

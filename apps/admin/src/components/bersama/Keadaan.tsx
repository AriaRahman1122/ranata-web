import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { pesanGalat } from '@/lib/galat';
import { cn } from '@/lib/utils';

export const Memuat = ({ className }: { className?: string }) => (
  <div className={cn('grid gap-3', className)} role="status">
    <span className="sr-only">Memuat...</span>
    {[70, 100, 100, 85].map((w, i) => (
      <Skeleton key={i} className="h-10" style={{ width: `${w}%` }} />
    ))}
  </div>
);

export const Gagal = ({ galat, ulang }: { galat: unknown; ulang: () => void }) => (
  <div role="alert" className="rounded-lg border border-destructive/40 bg-card p-6">
    <p className="font-semibold">Data belum bisa dimuat</p>
    <p className="mt-1 mb-4 text-muted-foreground">{pesanGalat(galat)}</p>
    <Button onClick={ulang}>Muat ulang</Button>
  </div>
);

export const Kosong = ({ judul, children }: { judul: string; children?: ReactNode }) => (
  <div className="rounded-lg border border-dashed border-taupe bg-card px-6 py-10 text-center">
    <p className="font-semibold">{judul}</p>
    <div className="mt-1 text-muted-foreground">{children}</div>
  </div>
);

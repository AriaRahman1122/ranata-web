import { CircleCheck, CircleX, Clock, LoaderCircle } from 'lucide-react';
import { formatWaktu } from '@ranata/shared';
import type { Pekerjaan, StatusTerbit } from '@/lib/tipe';

const RUPA: Record<StatusTerbit, { teks: string; ikon: typeof Clock; warna: string }> = {
  menunggu: { teks: 'Menunggu giliran', ikon: Clock, warna: 'text-muted-foreground' },
  membangun: { teks: 'Sedang membangun situs', ikon: LoaderCircle, warna: 'text-primary' },
  tayang: { teks: 'Tayang', ikon: CircleCheck, warna: 'text-green-800' },
  gagal: { teks: 'Gagal', ikon: CircleX, warna: 'text-destructive' },
};

export function StatusPekerjaan({ p }: { p: Pekerjaan }) {
  const r = RUPA[p.status];
  return (
    <div className="flex gap-3">
      <r.ikon
        aria-hidden
        className={`mt-0.5 size-5 shrink-0 ${r.warna} ${p.status === 'membangun' ? 'motion-safe:animate-spin' : ''}`}
      />
      <div>
        <p className="font-medium">{r.teks}</p>
        <p className="text-sm text-muted-foreground">
          {p.requested_by_name}, {formatWaktu(p.finished_at ?? p.created_at)}
        </p>
        {p.message && <p className="mt-1 text-sm">{p.message}</p>}
        {p.status === 'gagal' && p.run_url && (
          <a
            href={p.run_url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary underline underline-offset-4"
          >
            Catatan teknis untuk pengelola
          </a>
        )}
      </div>
    </div>
  );
}

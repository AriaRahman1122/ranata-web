import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export interface Jam {
  hari: string;
  buka: string | null;
  tutup: string | null;
}

/** Selama belum ada satu hari pun yang dinyalakan, jam buka tidak tampil di situs. */
export function InputJam({ nilai, ubah }: { nilai: Jam[]; ubah: (j: Jam[]) => void }) {
  const ambil = (hari: string) => nilai.find((j) => j.hari === hari) ?? { hari, buka: null, tutup: null };
  const ganti = (baru: Jam) => {
    const semua = HARI.map((h) => (h === baru.hari ? baru : ambil(h)));
    ubah(semua.some((j) => j.buka !== null) ? semua : []);
  };
  return (
    <ul className="grid gap-1">
      {HARI.map((h) => {
        const j = ambil(h);
        const buka = j.buka !== null;
        return (
          <li key={h} className="flex min-h-11 flex-wrap items-center gap-3">
            <Switch
              checked={buka}
              aria-label={`Buka hari ${h}`}
              onCheckedChange={(b) => ganti({ hari: h, buka: b ? '09:00' : null, tutup: b ? '17:00' : null })}
            />
            <span className="w-16">{h}</span>
            {buka ? (
              <span className="flex items-center gap-2">
                <Input
                  type="time"
                  className="w-28"
                  aria-label={`${h} buka jam`}
                  value={j.buka ?? ''}
                  onChange={(e) => ganti({ ...j, buka: e.target.value })}
                />
                -
                <Input
                  type="time"
                  className="w-28"
                  aria-label={`${h} tutup jam`}
                  value={j.tutup ?? ''}
                  onChange={(e) => ganti({ ...j, tutup: e.target.value })}
                />
              </span>
            ) : (
              <span className="text-muted-foreground">Tutup</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

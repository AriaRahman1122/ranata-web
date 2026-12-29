import { useMemo, useState, type ReactNode } from 'react';
import { BookOpenText, CircleHelp } from 'lucide-react';
import { useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { JendelaPanduan } from './JendelaPanduan';
import { KonteksPanduan, usePanduan } from './konteks';
import { TOPIK, TOPIK_AWAL, topikUntuk } from './topik';

/** Menyediakan jendela panduan untuk semua halaman admin. */
export function PenyediaPanduan({ owner, children }: { owner: boolean; children: ReactNode }) {
  const { pathname } = useLocation();
  const [kini, setKini] = useState<string | null>(null);
  const topikHalaman = topikUntuk(pathname);
  const nilai = useMemo(
    () => ({ topikHalaman, buka: (topik = TOPIK_AWAL) => setKini(topik) }),
    [topikHalaman],
  );
  return (
    <KonteksPanduan value={nilai}>
      {children}
      {kini && (
        <JendelaPanduan
          topik={TOPIK.filter((t) => owner || !t.khususOwner)}
          kini={kini}
          pilih={setKini}
          tutup={() => setKini(null)}
        />
      )}
    </KonteksPanduan>
  );
}

/** Di header setiap halaman: panduan umum. */
export function TombolPanduan() {
  const panduan = usePanduan();
  return (
    <Button
      variant="outline"
      size="sm"
      className="min-h-9 pointer-coarse:min-h-11 max-sm:size-11"
      aria-label="Panduan"
      onClick={() => panduan?.buka()}
    >
      <BookOpenText aria-hidden />
      <span className="max-sm:hidden">Panduan</span>
    </Button>
  );
}

/** Di sebelah judul: panduan untuk halaman yang sedang dibuka. */
export function TombolPanduanHalaman() {
  const panduan = usePanduan();
  if (!panduan?.topikHalaman) return null;
  const { buka, topikHalaman } = panduan;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="min-h-9 text-primary pointer-coarse:min-h-11"
      onClick={() => buka(topikHalaman)}
    >
      <CircleHelp aria-hidden /> Panduan halaman
    </Button>
  );
}

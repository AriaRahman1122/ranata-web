import { useState } from 'react';
import { formatWaktu } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { useOwner } from '@/fitur/auth/sesi';
import { hapusPermanen, simpanBaris, useAksi, useSampah, type BarisSampah } from '@/lib/data';
import { LABEL_TABEL, namaBaris } from '@/lib/tipe';

function nama(b: BarisSampah) {
  const t = b.isi.treatments;
  const induk = typeof t === 'object' && t !== null && 'name' in t ? String(t.name) : '';
  return induk ? [induk, b.isi.label].filter(Boolean).join(', ') : namaBaris(b.isi);
}

export function Sampah() {
  const q = useSampah();
  const owner = useOwner();
  const [hapus, setHapus] = useState<BarisSampah | null>(null);
  const pulihkan = useAksi((b: BarisSampah) => simpanBaris(b.tabel, b.id, { deleted_at: null }), {
    sukses: (b) => `${nama(b)} dipulihkan.`,
  });
  const permanen = useAksi((b: BarisSampah) => hapusPermanen(b.tabel, b.id), {
    sukses: (b) => `${nama(b)} dihapus permanen.`,
  });

  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  return (
    <>
      <Judul
        teks="Sampah"
        ket="Data yang dihapus disimpan di sini sampai dipulihkan. Hanya owner yang bisa menghapus permanen."
      />
      {q.data.length === 0 ? (
        <Kosong judul="Sampah kosong">Data yang kamu hapus akan muncul di sini.</Kosong>
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {q.data.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium">{nama(b)}</p>
                <p className="text-sm text-muted-foreground">
                  {LABEL_TABEL[b.tabel]}, dihapus {formatWaktu(b.deleted_at)}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => pulihkan.mutate(b)}
                aria-label={`Pulihkan ${nama(b)}`}
              >
                Pulihkan
              </Button>
              {owner && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => setHapus(b)}
                  aria-label={`Hapus permanen ${nama(b)}`}
                >
                  Hapus permanen
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Konfirmasi
        buka={hapus !== null}
        tutup={() => setHapus(null)}
        judul={`Hapus permanen ${hapus ? nama(hapus) : ''}?`}
        isi={
          hapus?.tabel === 'categories' || hapus?.tabel === 'treatments'
            ? 'Semua harga di dalamnya ikut terhapus. Tindakan ini tidak bisa dibatalkan dari Sampah.'
            : 'Tindakan ini tidak bisa dibatalkan dari Sampah.'
        }
        aksi="Hapus permanen"
        jalankan={() => hapus && permanen.mutate(hapus)}
      />
    </>
  );
}

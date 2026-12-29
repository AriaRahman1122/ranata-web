import { useState } from 'react';
import { formatWaktu } from '@ranata/shared';
import { Button } from '@/components/ui/button';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { pulihkanRiwayat, useAksi, useRiwayat, useTabel, type Riwayat as Catatan } from '@/lib/data';
import { LABEL_TABEL, namaBaris } from '@/lib/tipe';
import { LABEL_PENGATURAN, perubahan } from './perubahan';

export function Riwayat() {
  const [tabel, setTabel] = useState('');
  const [halaman, setHalaman] = useState(0);
  const [pulih, setPulih] = useState<Catatan | null>(null);
  const q = useRiwayat(tabel, halaman);
  const treatment = useTabel('treatments');
  const pulihkan = useAksi((c: Catatan) => pulihkanRiwayat(c.id), {
    sukses: 'Nilai lama dipulihkan sebagai draf.',
  });

  /** Baris harga hanya menyimpan "Ketiak"; tanpa nama treatment catatannya tidak bisa dikenali. */
  const nama = (c: Catatan) => {
    const b = c.new_value ?? c.old_value;
    if (c.table_name === 'site_settings') return LABEL_PENGATURAN[String(b?.key)] ?? namaBaris(b);
    if (c.table_name !== 'treatment_variants') return namaBaris(b);
    const t = treatment.data?.find((x) => x.id === b?.treatment_id)?.name ?? '';
    return [t, b?.label].filter(Boolean).join(', ') || '(tanpa nama)';
  };

  return (
    <>
      <Judul teks="Riwayat perubahan" ket="Siapa mengubah apa, dan nilainya sebelum diubah.">
        <select
          aria-label="Saring jenis data"
          className="h-9 rounded-md border border-input bg-card px-3 pointer-coarse:h-11"
          value={tabel}
          onChange={(e) => {
            setTabel(e.target.value);
            setHalaman(0);
          }}
        >
          <option value="">Semua data</option>
          {Object.entries(LABEL_TABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Judul>
      {q.isPending ? (
        <Memuat />
      ) : q.isError ? (
        <Gagal galat={q.error} ulang={() => void q.refetch()} />
      ) : q.data.length === 0 ? (
        <Kosong judul="Belum ada perubahan">Setiap perubahan dari admin akan tercatat di sini.</Kosong>
      ) : (
        <>
          <ul className="divide-y rounded-lg border bg-card">
            {q.data.slice(0, 40).map((c) => {
              const kolom = perubahan(c.old_value, c.new_value);
              const kataKerja =
                c.action === 'insert'
                  ? 'menambah'
                  : c.action === 'delete'
                    ? 'menghapus permanen'
                    : c.new_value?.deleted_at && !c.old_value?.deleted_at
                      ? 'memindah ke Sampah'
                      : 'mengubah';
              const bisa = c.action !== 'insert' && !['profiles', 'package_items'].includes(c.table_name);
              return (
                <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1 basis-72">
                    <p>
                      <span className="font-medium">{c.actor_name}</span> {kataKerja}{' '}
                      <span className="font-medium">{nama(c)}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {LABEL_TABEL[c.table_name] ?? c.table_name}, {formatWaktu(c.created_at)}
                    </p>
                    {kolom.map((k) => (
                      <p key={k.label} className="mt-1 text-sm wrap-break-word">
                        {k.label}: <s className="text-muted-foreground">{k.lama}</s> menjadi {k.baru}
                      </p>
                    ))}
                  </div>
                  {bisa && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPulih(c)}
                      aria-label={`Pulihkan nilai lama ${nama(c)}`}
                    >
                      Pulihkan
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex justify-between">
            <Button variant="outline" disabled={halaman === 0} onClick={() => setHalaman(halaman - 1)}>
              Lebih baru
            </Button>
            <Button variant="outline" disabled={q.data.length <= 40} onClick={() => setHalaman(halaman + 1)}>
              Lebih lama
            </Button>
          </div>
        </>
      )}
      <Konfirmasi
        buka={pulih !== null}
        tutup={() => setPulih(null)}
        judul={`Pulihkan ${pulih ? nama(pulih) : ''}?`}
        isi={`Semua isian data ini kembali seperti sebelum ${pulih ? formatWaktu(pulih.created_at) : ''}. Perubahan sesudahnya pada data yang sama ikut tertimpa.`}
        aksi="Pulihkan"
        jalankan={() => pulih && pulihkan.mutate(pulih)}
      />
    </>
  );
}

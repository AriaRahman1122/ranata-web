import { useState } from 'react';
import { InputRupiah } from '@/fitur/crud/InputRupiah';
import { cn } from '@/lib/utils';

interface Props {
  nilai: number | null;
  label: string;
  wajib?: boolean;
  /** Mengembalikan pesan bila nilainya ditolak, null bila boleh disimpan. */
  periksa: (n: number | null) => string | null;
  simpan: (n: number | null) => void;
  className?: string;
}

/** Harga yang langsung bisa diketik di tabel. Enter atau pindah kolom menyimpan, Esc membatalkan. */
export function SelHarga({ nilai, label, wajib, periksa, simpan, className }: Props) {
  const [draf, setDraf] = useState<{ n: number | null } | null>(null);
  const [galat, setGalat] = useState('');
  const [batal, setBatal] = useState(0);
  const selesai = () => {
    if (!draf) return;
    if (draf.n === nilai) {
      setDraf(null);
      setGalat('');
      return;
    }
    const pesan = Number.isNaN(draf.n)
      ? 'Tulis angka saja, contoh 99000.'
      : wajib && draf.n === null
        ? 'Harga tidak boleh kosong.'
        : periksa(draf.n);
    if (pesan) return setGalat(pesan);
    simpan(draf.n);
    setDraf(null);
    setGalat('');
  };
  return (
    <div className={cn('min-w-32', className)}>
      <InputRupiah
        // Nilai baru dari server atau pembatalan harus membuang ketikan lama.
        key={`${nilai}-${batal}`}
        nilai={draf ? draf.n : nilai}
        ubah={(n) => setDraf({ n })}
        selesai={selesai}
        aria-label={label}
        aria-invalid={galat ? true : undefined}
        placeholder="-"
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            setDraf(null);
            setGalat('');
            setBatal(batal + 1);
          }
        }}
        className="border-border bg-background shadow-none hover:border-input focus:bg-card"
      />
      {galat && (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {galat}
        </p>
      )}
    </div>
  );
}

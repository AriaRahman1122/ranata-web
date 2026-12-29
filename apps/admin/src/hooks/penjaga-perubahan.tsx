import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';

/** Menahan pindah halaman (termasuk tombol kembali dan tutup tab) selama ada isian belum disimpan. */
export function usePenjagaPerubahan(berubah: boolean) {
  const b = useBlocker(berubah);
  useEffect(() => {
    if (!berubah) return;
    const tahan = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', tahan);
    return () => removeEventListener('beforeunload', tahan);
  }, [berubah]);
  return (
    <Konfirmasi
      buka={b.state === 'blocked'}
      tutup={() => b.reset?.()}
      judul="Pindah halaman tanpa menyimpan?"
      isi="Isian yang belum disimpan akan hilang."
      aksi="Pindah"
      batal="Tetap di sini"
      jalankan={() => b.proceed?.()}
    />
  );
}

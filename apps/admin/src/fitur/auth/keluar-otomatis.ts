import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

const KUNCI = 'ranata-aktif';
const BATAS_MENIT = 60;

/** Keluar setelah lama tidak dipakai, supaya admin tidak tertinggal terbuka di komputer klinik. */
export function useKeluarOtomatis() {
  useEffect(() => {
    let terakhirTulis = 0;
    const catat = () => {
      if (Date.now() - terakhirTulis < 10_000) return;
      terakhirTulis = Date.now();
      localStorage.setItem(KUNCI, String(terakhirTulis));
    };
    const periksa = () => {
      // Dibaca dari localStorage, jadi aktivitas di tab lain ikut dihitung.
      const diam = Date.now() - Number(localStorage.getItem(KUNCI) ?? Date.now());
      if (diam < BATAS_MENIT * 60_000) return false;
      localStorage.removeItem(KUNCI);
      toast.info(`Kamu keluar otomatis karena ${BATAS_MENIT} menit tidak ada aktivitas.`);
      void supabase.auth.signOut({ scope: 'local' });
      return true;
    };
    if (!periksa()) catat();
    const jeda = setInterval(periksa, 30_000);
    const terlihat = () => document.visibilityState === 'visible' && periksa();
    addEventListener('pointerdown', catat);
    addEventListener('keydown', catat);
    document.addEventListener('visibilitychange', terlihat);
    return () => {
      clearInterval(jeda);
      removeEventListener('pointerdown', catat);
      removeEventListener('keydown', catat);
      document.removeEventListener('visibilitychange', terlihat);
    };
  }, []);
}

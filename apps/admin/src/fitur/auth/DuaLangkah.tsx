import { useState, type FormEvent, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { pesanGalat } from '@/lib/galat';
import { butuhKode, faktorAktif, keluar, periksaKode } from '@/lib/akun';
import { Bingkai } from './Bingkai';
import { useSesi } from './sesi';

export const useFaktor = () => {
  const { sesi } = useSesi();
  return useQuery({
    queryKey: ['faktor', sesi?.idPengguna],
    enabled: sesi !== null,
    queryFn: faktorAktif,
  });
};

export function IsianKode({
  teksTombol,
  proses,
}: {
  teksTombol: string;
  proses: (kode: string) => Promise<void>;
}) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const kode = String(new FormData(e.currentTarget).get('kode')).replace(/\D/g, '');
    if (kode.length !== 6) return setGalat('Kodenya 6 angka.');
    setSibuk(true);
    setGalat('');
    try {
      await proses(kode);
    } catch (g) {
      setGalat(pesanGalat(g));
    }
    setSibuk(false);
  };
  return (
    <form onSubmit={(e) => void kirim(e)} className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="kode">Kode 6 angka</Label>
        <Input
          id="kode"
          name="kode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          required
          aria-describedby={galat ? 'galat-kode' : undefined}
          className="max-w-44 text-lg tracking-widest"
        />
      </div>
      {galat && (
        <p id="galat-kode" role="alert" className="text-sm text-destructive">
          {galat}
        </p>
      )}
      <Button type="submit" disabled={sibuk} className="justify-self-start">
        {sibuk ? 'Memeriksa...' : teksTombol}
      </Button>
    </form>
  );
}

/** Menahan isi admin sampai kode dimasukkan. Database memeriksa hal yang sama di `private.sesi_kuat()`. */
export function PenjagaDuaLangkah({ children }: { children: ReactNode }) {
  const { sesi } = useSesi();
  const q = useQuery({
    queryKey: ['tingkat', sesi?.token],
    enabled: sesi !== null,
    queryFn: butuhKode,
  });
  if (q.isPending) return <Memuat className="p-8" />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  if (!q.data) return children;

  return (
    <Bingkai judul="Verifikasi dua langkah">
      <p className="mb-4">Buka aplikasi autentikator di HP kamu, lalu ketik kode untuk Ranata.</p>
      <IsianKode teksTombol="Lanjutkan" proses={(kode) => periksaKode(kode)} />
      <Button variant="link" className="mt-4 px-0" onClick={() => void keluar('perangkat ini')}>
        Masuk dengan akun lain
      </Button>
    </Bingkai>
  );
}

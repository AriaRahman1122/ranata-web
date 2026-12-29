import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { pesanGalat } from '@/lib/galat';
import { supabase } from '@/lib/supabase';
import { Bingkai } from './Bingkai';
import { PenjagaDuaLangkah } from './DuaLangkah';
import { IsianSandi } from './IsianSandi';
import { useSesi } from './sesi';

export function AturSandi() {
  const { sesi, siap } = useSesi();
  const navigasi = useNavigate();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  if (!siap) return null;
  if (!sesi) return <Navigate to="/masuk" replace />;

  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isi = new FormData(e.currentTarget);
    const sandi = String(isi.get('sandi'));
    if (sandi.length < 12) return setGalat('Pakai minimal 12 karakter.');
    if (sandi !== isi.get('ulang')) return setGalat('Kedua kata sandi belum sama.');
    setSibuk(true);
    const { error } = await supabase.auth.updateUser({ password: sandi });
    setSibuk(false);
    if (error) return setGalat(pesanGalat(error));
    toast.success('Kata sandi tersimpan.');
    void navigasi('/');
  };
  return (
    <PenjagaDuaLangkah>
      <Bingkai judul="Buat kata sandi">
        <form onSubmit={(e) => void kirim(e)} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="sandi">Kata sandi baru</Label>
            <IsianSandi
              id="sandi"
              name="sandi"
              autoComplete="new-password"
              aria-describedby="aturan"
              required
            />
            <p id="aturan" className="text-sm text-muted-foreground">
              Minimal 12 karakter. Beberapa kata acak lebih kuat daripada satu kata rumit.
            </p>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ulang">Ulangi kata sandi</Label>
            <IsianSandi id="ulang" name="ulang" autoComplete="new-password" required />
          </div>
          {galat && (
            <p role="alert" className="text-sm text-destructive">
              {galat}
            </p>
          )}
          <Button type="submit" disabled={sibuk}>
            {sibuk ? 'Menyimpan...' : 'Simpan kata sandi'}
          </Button>
        </form>
      </Bingkai>
    </PenjagaDuaLangkah>
  );
}

import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { pesanGalat } from '@/lib/galat';
import { supabase } from '@/lib/supabase';
import { Bingkai } from './Bingkai';
import { IsianSandi } from './IsianSandi';
import { useSesi } from './sesi';

export function Masuk() {
  const { sesi } = useSesi();
  const [param] = useSearchParams();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState(
    param.get('tautan')
      ? 'Tautan di email sudah kedaluwarsa atau pernah dipakai. Minta tautan baru lewat "Lupa kata sandi".'
      : '',
  );
  if (sesi) return <Navigate to="/" replace />;

  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isi = new FormData(e.currentTarget);
    setSibuk(true);
    setGalat('');
    const { error } = await supabase.auth.signInWithPassword({
      email: String(isi.get('email')).trim(),
      password: String(isi.get('sandi')),
    });
    if (error) setGalat(pesanGalat(error));
    setSibuk(false);
  };
  return (
    <Bingkai judul="Masuk ke admin">
      <form onSubmit={(e) => void kirim(e)} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="sandi">Kata sandi</Label>
          <IsianSandi id="sandi" name="sandi" autoComplete="current-password" required />
        </div>
        {galat && (
          <p role="alert" className="text-sm text-destructive">
            {galat}
          </p>
        )}
        <Button type="submit" disabled={sibuk}>
          {sibuk ? 'Memeriksa...' : 'Masuk'}
        </Button>
        <Link to="/lupa-sandi" className="py-2 text-sm text-primary underline underline-offset-4">
          Lupa kata sandi
        </Link>
      </form>
    </Bingkai>
  );
}

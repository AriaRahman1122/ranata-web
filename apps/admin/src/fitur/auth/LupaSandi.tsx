import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { pesanGalat } from '@/lib/galat';
import { supabase } from '@/lib/supabase';
import { Bingkai } from './Bingkai';

export function LupaSandi() {
  const [terkirim, setTerkirim] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const kirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    setSibuk(true);
    setGalat('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}${location.pathname}`,
    });
    if (error) setGalat(pesanGalat(error));
    else setTerkirim(true);
    setSibuk(false);
  };
  return (
    <Bingkai judul="Lupa kata sandi">
      {terkirim ? (
        <p>
          Kalau email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek juga folder spam.
        </p>
      ) : (
        <form onSubmit={(e) => void kirim(e)} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email akunmu</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          {galat && (
            <p role="alert" className="text-sm text-destructive">
              {galat}
            </p>
          )}
          <Button type="submit" disabled={sibuk}>
            {sibuk ? 'Mengirim...' : 'Kirim tautan'}
          </Button>
        </form>
      )}
      <Link to="/masuk" className="mt-4 inline-block py-2 text-sm text-primary underline underline-offset-4">
        Kembali ke halaman masuk
      </Link>
    </Bingkai>
  );
}

import { useState } from 'react';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { Konfirmasi } from '@/components/bersama/Konfirmasi';
import { Button } from '@/components/ui/button';
import { IsianKode, useFaktor } from '@/fitur/auth/DuaLangkah';
import { useAksi } from '@/lib/data';
import { supabase } from '@/lib/supabase';

interface Pendaftaran {
  id: string;
  qr: string;
  rahasia: string;
}

export function KeamananAkun() {
  const q = useFaktor();
  const [daftar, setDaftar] = useState<Pendaftaran | null>(null);
  const [matikan, setMatikan] = useState(false);
  const mulai = useAksi(async () => {
    // Pendaftaran yang ditinggal di tengah jalan dibersihkan, supaya bisa diulang.
    const { data: lama } = await supabase.auth.mfa.listFactors();
    for (const f of lama?.all ?? []) {
      if (f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      issuer: 'Ranata',
      friendlyName: 'Aplikasi autentikator',
    });
    if (error) throw error;
    setDaftar({ id: data.id, qr: data.totp.qr_code, rahasia: data.totp.secret });
  });
  const lepas = useAksi(
    async () => {
      for (const f of q.data ?? []) {
        const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id });
        if (error) throw error;
      }
      await supabase.auth.refreshSession();
      await q.refetch();
    },
    { sukses: 'Verifikasi dua langkah dimatikan.' },
  );

  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  const aktif = q.data.length > 0;

  const selesai = async (code: string) => {
    if (!daftar) return;
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: daftar.id, code });
    if (error) throw error;
    setDaftar(null);
    await q.refetch();
    toast.success('Verifikasi dua langkah aktif.');
  };

  return (
    <>
      <Judul
        teks="Keamanan akun"
        ket="Berlaku untuk akunmu sendiri. Setiap pengguna mengaturnya dari akunnya masing-masing."
      />
      <section className="max-w-2xl rounded-lg border bg-card p-5">
        <h2 className="flex items-center gap-2 text-xl">
          {aktif ? (
            <ShieldCheck className="size-5 text-primary" aria-hidden />
          ) : (
            <ShieldOff className="size-5 text-muted-foreground" aria-hidden />
          )}
          Verifikasi dua langkah {aktif ? 'aktif' : 'belum aktif'}
        </h2>
        <p className="mt-2 text-muted-foreground">
          Setelah kata sandi, admin meminta kode 6 angka dari HP kamu. Orang yang tahu kata sandimu tetap
          tidak bisa masuk.
        </p>
        {!aktif && !daftar && (
          <Button className="mt-4" disabled={mulai.isPending} onClick={() => mulai.mutate(undefined)}>
            Aktifkan
          </Button>
        )}
        {daftar && (
          <ol className="mt-5 grid list-decimal gap-5 pl-5">
            <li>
              Pasang aplikasi autentikator di HP, misalnya Google Authenticator atau Microsoft Authenticator.
            </li>
            <li>
              Pindai kode ini dari aplikasi tersebut.
              <img
                src={daftar.qr}
                alt="Kode QR untuk aplikasi autentikator"
                width={200}
                height={200}
                className="my-3 rounded-md bg-white p-2"
              />
              <span className="text-sm text-muted-foreground">
                Tidak bisa memindai? Ketik kunci ini: <code className="break-all">{daftar.rahasia}</code>
              </span>
            </li>
            <li>
              Ketik kode yang muncul di aplikasi.
              <div className="mt-3">
                <IsianKode teksTombol="Aktifkan sekarang" proses={selesai} />
              </div>
            </li>
          </ol>
        )}
        {aktif && (
          <Button variant="outline" className="mt-4" onClick={() => setMatikan(true)}>
            Matikan
          </Button>
        )}
      </section>
      <section className="mt-6 max-w-2xl rounded-lg border bg-card p-5">
        <h2 className="text-xl">Kata sandi dan perangkat</h2>
        <p className="mt-2 text-muted-foreground">
          Kalau HP atau komputermu hilang, keluarkan semua perangkat lalu ganti kata sandinya.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/atur-sandi">Ganti kata sandi</Link>
          </Button>
          <Button variant="outline" onClick={() => void supabase.auth.signOut({ scope: 'global' })}>
            Keluar dari semua perangkat
          </Button>
        </div>
      </section>
      <Konfirmasi
        buka={matikan}
        tutup={() => setMatikan(false)}
        judul="Matikan verifikasi dua langkah?"
        isi="Setelah ini akunmu hanya dijaga kata sandi."
        aksi="Matikan"
        jalankan={() => lepas.mutate(undefined)}
      />
    </>
  );
}

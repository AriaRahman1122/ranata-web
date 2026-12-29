import { useState } from 'react';
import { ExternalLink, LogOut, Menu } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { Bingkai } from '@/fitur/auth/Bingkai';
import { PenjagaDuaLangkah } from '@/fitur/auth/DuaLangkah';
import { useKeluarOtomatis } from '@/fitur/auth/keluar-otomatis';
import { useProfil, useSesi } from '@/fitur/auth/sesi';
import { PenyediaPanduan, TombolPanduan } from '@/fitur/panduan/Panduan';
import { useDraf } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import type { Profil } from '@/lib/tipe';
import { cn } from '@/lib/utils';
import logo from '@/logo.svg';
import { MENU } from './menu';

/** Admin selalu berada di `<situs>/admin/`, jadi situs publik satu tingkat di atasnya. */
const SITUS = import.meta.env.DEV ? '/' : new URL('../', location.href.split('#')[0]).href;

export function Kerangka() {
  const { sesi, siap } = useSesi();
  if (!siap) return <Memuat className="p-8" />;
  if (!sesi) return <Navigate to="/masuk" replace />;
  return (
    <PenjagaDuaLangkah>
      <Berizin />
    </PenjagaDuaLangkah>
  );
}

function Berizin() {
  const profil = useProfil();
  useKeluarOtomatis();
  if (profil.isPending) return <Memuat className="p-8" />;
  if (profil.isError) return <Gagal galat={profil.error} ulang={() => void profil.refetch()} />;
  if (!profil.data) {
    return (
      <Bingkai judul="Akun ini belum punya akses">
        <p className="mb-4">Minta owner mengaktifkan akunmu lewat menu Pengguna.</p>
        <Button onClick={() => void supabase.auth.signOut()}>Keluar</Button>
      </Bingkai>
    );
  }
  return (
    <PenyediaPanduan owner={profil.data.role === 'owner'}>
      <Isi profil={profil.data} />
    </PenyediaPanduan>
  );
}

function Isi({ profil }: { profil: Profil }) {
  const [buka, setBuka] = useState(false);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15.5rem_1fr]">
      <a
        href="#isi-utama"
        onClick={(e) => {
          // Router memakai hash, jadi fokus dipindah tanpa mengubah alamat.
          e.preventDefault();
          document.getElementById('isi-utama')?.focus();
        }}
        className="absolute -top-20 left-2 z-50 rounded bg-primary px-4 py-2 text-primary-foreground focus:top-2"
      >
        Langsung ke isi
      </a>
      <aside className="sticky top-0 hidden h-dvh bg-sand px-3 py-5 lg:block">
        <Navigasi profil={profil} />
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-background px-4 py-2 lg:justify-end lg:px-8">
          <Sheet open={buka} onOpenChange={setBuka}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11 lg:hidden" aria-label="Buka menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sand px-3 py-5" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu admin</SheetTitle>
              <Navigasi profil={profil} pilih={() => setBuka(false)} />
            </SheetContent>
          </Sheet>
          <TombolDraf />
        </header>
        <main id="isi-utama" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 outline-none lg:px-8">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}

function TombolDraf() {
  const { data } = useDraf();
  const n = data?.perbedaan.length ?? 0;
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <span className="text-sm text-muted-foreground" aria-live="polite">
        {data &&
          (n === 0 ? (
            'Semua sudah tayang'
          ) : (
            <>
              {n} <span className="max-sm:sr-only">perubahan </span>belum tayang
            </>
          ))}
      </span>
      <Button
        asChild
        size="sm"
        variant={n > 0 ? 'default' : 'outline'}
        className="min-h-9 pointer-coarse:min-h-11"
      >
        <Link to="/terbitkan">Terbitkan</Link>
      </Button>
      <TombolPanduan />
    </div>
  );
}

function Navigasi({ profil, pilih }: { profil: Profil; pilih?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <img src={logo} alt="PT Ranata Estetika Prima" width={116} height={58} className="mx-2 mb-4 shrink-0" />
      <nav aria-label="Menu admin" className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-4">
        {MENU.map((g) => (
          <div key={g.judul ?? 'utama'}>
            {g.judul && <p className="mb-1 px-3 text-sm font-semibold text-muted-foreground">{g.judul}</p>}
            <ul>
              {g.isi
                .filter((b) => !b.khususOwner || profil.role === 'owner')
                .map((b) => (
                  <li key={b.ke}>
                    <NavLink
                      to={b.ke}
                      end={b.ke === '/'}
                      onClick={pilih}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-9 items-center gap-3 rounded-md px-3 hover:bg-cream/70 pointer-coarse:min-h-11',
                          isActive && 'bg-cream font-semibold text-primary hover:bg-cream',
                        )
                      }
                    >
                      <b.ikon className="size-4 shrink-0" aria-hidden />
                      {b.teks}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 border-t border-taupe/50 pt-3">
        <a
          href={SITUS}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-9 items-center gap-3 px-3 hover:underline pointer-coarse:min-h-11"
        >
          <ExternalLink className="size-4" aria-hidden /> Lihat situs
        </a>
        <button
          type="button"
          onClick={() => void supabase.auth.signOut()}
          className="flex min-h-9 w-full items-center gap-3 px-3 text-left hover:underline pointer-coarse:min-h-11"
        >
          <LogOut className="size-4" aria-hidden /> Keluar
        </button>
        <p className="mt-2 px-3 text-sm text-muted-foreground">
          {profil.full_name}, {profil.role}
        </p>
      </div>
    </div>
  );
}

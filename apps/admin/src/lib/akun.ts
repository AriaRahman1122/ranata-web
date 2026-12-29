import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Profil } from './tipe';

/**
 * Semua urusan masuk, sesi, dan kode dua langkah. Bersama `data.ts` dan `gambar.ts`, hanya tiga berkas
 * ini yang mengenal penyedia database. Ganti penyedia berarti menulis ulang isinya, bukan halamannya.
 */
export interface Sesi {
  idPengguna: string;
  token: string;
}
export type KejadianSesi = 'berubah' | 'keluar';

const ringkas = (s: Session | null): Sesi | null => s && { idPengguna: s.user.id, token: s.access_token };

function lempar({ error }: { error: unknown }) {
  if (error) throw error;
}

export function pantauSesi(lapor: (kejadian: KejadianSesi, sesi: Sesi | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((kejadian, sesi) =>
    lapor(kejadian === 'SIGNED_OUT' ? 'keluar' : 'berubah', ringkas(sesi)),
  );
  return () => data.subscription.unsubscribe();
}

export const masuk = async (email: string, password: string) =>
  lempar(await supabase.auth.signInWithPassword({ email, password }));

export const keluar = async (cakupan: 'perangkat ini' | 'semua perangkat' = 'semua perangkat') =>
  lempar(await supabase.auth.signOut({ scope: cakupan === 'perangkat ini' ? 'local' : 'global' }));

export const kirimAturUlang = async (email: string, redirectTo: string) =>
  lempar(await supabase.auth.resetPasswordForEmail(email, { redirectTo }));

export const gantiSandi = async (password: string) => lempar(await supabase.auth.updateUser({ password }));

/** Menukar token dari tautan email menjadi sesi. */
export const pakaiTautan = async (access_token: string, refresh_token: string) =>
  lempar(await supabase.auth.setSession({ access_token, refresh_token }));

export async function profilSaya(): Promise<Profil | null> {
  const { data, error } = await supabase.rpc('my_profile');
  if (error) throw error;
  return (data as Profil[] | null)?.[0] ?? null;
}

// ---------------------------------------------------------------- Dua langkah

export async function faktorAktif() {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data.totp.map((f) => f.id);
}

export async function butuhKode() {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return data.nextLevel === 'aal2' && data.currentLevel !== 'aal2';
}

export async function periksaKode(code: string, factorId?: string) {
  const id = factorId ?? (await faktorAktif())[0];
  if (!id) throw new Error('Faktor tidak ditemukan');
  lempar(await supabase.auth.mfa.challengeAndVerify({ factorId: id, code }));
}

export async function mulaiDuaLangkah() {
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
  return { id: data.id, qr: data.totp.qr_code, rahasia: data.totp.secret };
}

export async function matikanDuaLangkah() {
  for (const factorId of await faktorAktif()) lempar(await supabase.auth.mfa.unenroll({ factorId }));
  await supabase.auth.refreshSession();
}

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function wajib(nama: string): string {
  const v = process.env[nama];
  if (!v) throw new Error(`Variabel ${nama} belum diisi. Lihat .env.example.`);
  return v;
}

/** Klien berhak penuh untuk skrip lokal dan cadangan. Kuncinya tidak pernah dipakai di browser. */
export const klienSistem = (): SupabaseClient =>
  createClient(wajib('SUPABASE_URL'), wajib('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });

import { createClient } from '@supabase/supabase-js';

const url: unknown = import.meta.env.VITE_SUPABASE_URL;
const kunci: unknown = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const tersambung = typeof url === 'string' && url !== '' && typeof kunci === 'string' && kunci !== '';

export const supabase = createClient(
  tersambung ? String(url) : 'http://belum-diatur.invalid',
  tersambung ? String(kunci) : 'belum-diatur',
  // Router memakai hash, jadi token dari tautan undangan ditangani sendiri di main.tsx.
  { auth: { detectSessionInUrl: false, flowType: 'implicit' } },
);

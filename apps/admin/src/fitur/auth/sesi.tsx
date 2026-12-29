import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profil } from '@/lib/tipe';

interface Sesi {
  sesi: Session | null;
  siap: boolean;
}
const Konteks = createContext<Sesi>({ sesi: null, siap: false });

export function SesiProvider({ children }: { children: ReactNode }) {
  const [nilai, setNilai] = useState<Sesi>({ sesi: null, siap: false });
  const qc = useQueryClient();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((kejadian, sesi) => {
      setNilai({ sesi, siap: true });
      if (kejadian === 'SIGNED_OUT') qc.clear();
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);
  return <Konteks value={nilai}>{children}</Konteks>;
}

export const useSesi = () => useContext(Konteks);

export function useProfil() {
  const { sesi } = useSesi();
  return useQuery({
    queryKey: ['profil', sesi?.user.id],
    enabled: sesi !== null,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_profile');
      if (error) throw error;
      return ((data as Profil[] | null)?.[0] ?? null) satisfies Profil | null;
    },
  });
}

export function useOwner() {
  const { data } = useProfil();
  return useMemo(() => data?.role === 'owner', [data]);
}

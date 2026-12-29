import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { pantauSesi, profilSaya, type Sesi } from '@/lib/akun';

interface KeadaanSesi {
  sesi: Sesi | null;
  siap: boolean;
}
const Konteks = createContext<KeadaanSesi>({ sesi: null, siap: false });

export function SesiProvider({ children }: { children: ReactNode }) {
  const [nilai, setNilai] = useState<KeadaanSesi>({ sesi: null, siap: false });
  const qc = useQueryClient();
  useEffect(
    () =>
      pantauSesi((kejadian, sesi) => {
        setNilai({ sesi, siap: true });
        if (kejadian === 'keluar') qc.clear();
      }),
    [qc],
  );
  return <Konteks value={nilai}>{children}</Konteks>;
}

export const useSesi = () => useContext(Konteks);

export function useProfil() {
  const { sesi } = useSesi();
  return useQuery({
    queryKey: ['profil', sesi?.idPengguna],
    enabled: sesi !== null,
    staleTime: 60_000,
    queryFn: profilSaya,
  });
}

export function useOwner() {
  const { data } = useProfil();
  return useMemo(() => data?.role === 'owner', [data]);
}

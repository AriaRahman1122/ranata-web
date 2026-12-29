import { createContext, use } from 'react';

interface Panduan {
  /** Topik halaman yang sedang dibuka. Null kalau halamannya tidak punya panduan. */
  topikHalaman: string | null;
  buka: (topik?: string) => void;
}
export const KonteksPanduan = createContext<Panduan | null>(null);
export const usePanduan = () => use(KonteksPanduan);

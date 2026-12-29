import type { ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Props {
  buka: boolean;
  tutup: () => void;
  judul: string;
  isi: ReactNode;
  aksi: string;
  jalankan: () => void;
  batal?: string;
}

export const Konfirmasi = ({ buka, tutup, judul, isi, aksi, jalankan, batal = 'Batal' }: Props) => (
  <AlertDialog open={buka} onOpenChange={(b) => !b && tutup()}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{judul}</AlertDialogTitle>
        <AlertDialogDescription>{isi}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{batal}</AlertDialogCancel>
        <AlertDialogAction onClick={jalankan}>{aksi}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

import { useState, type FormEventHandler, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { usePenjagaPerubahan } from '@/hooks/penjaga-perubahan';
import { Konfirmasi } from './Konfirmasi';

interface Props {
  judul: string;
  ket?: string;
  berubah: boolean;
  sibuk: boolean;
  tutup: () => void;
  kirim: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  tombol?: string;
}

/** Panel samping untuk semua form. Menutup dengan perubahan belum disimpan selalu ditanya dulu. */
export function PanelForm({ judul, ket, berubah, sibuk, tutup, kirim, children, tombol = 'Simpan' }: Props) {
  const [tanya, setTanya] = useState(false);
  const dialog = usePenjagaPerubahan(berubah);
  const coba = () => (berubah ? setTanya(true) : tutup());
  return (
    <Sheet open onOpenChange={(b) => !b && coba()}>
      <SheetContent
        className="w-full gap-0 p-0 sm:max-w-xl"
        {...(ket ? {} : { 'aria-describedby': undefined })}
      >
        <SheetHeader className="border-b px-5 py-4 pr-14">
          <SheetTitle className="text-lg">{judul}</SheetTitle>
          {ket && <SheetDescription>{ket}</SheetDescription>}
        </SheetHeader>
        <form onSubmit={kirim} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="grid flex-1 content-start gap-5 overflow-y-auto px-5 py-5">{children}</div>
          <div className="flex gap-2 border-t bg-card px-5 py-3">
            <Button type="submit" disabled={sibuk} className="flex-1 sm:flex-none">
              {sibuk ? 'Menyimpan...' : tombol}
            </Button>
            <Button type="button" variant="outline" onClick={coba}>
              Batal
            </Button>
          </div>
        </form>
        <Konfirmasi
          buka={tanya}
          tutup={() => setTanya(false)}
          judul="Buang perubahan?"
          isi="Isian yang belum disimpan akan hilang."
          aksi="Buang"
          batal="Lanjut mengisi"
          jalankan={tutup}
        />
        {dialog}
      </SheetContent>
    </Sheet>
  );
}

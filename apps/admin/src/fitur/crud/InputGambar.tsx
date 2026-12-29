import { useId, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pesanGalat } from '@/lib/galat';
import { unggahGambar, useAlamatGambar } from '@/lib/gambar';

interface Props {
  id: string;
  path: string | null;
  folder: string;
  ubah: (path: string | null) => void;
}

export function InputGambar({ id, path, folder, ubah }: Props) {
  const { data: alamat } = useAlamatGambar(path);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const ket = useId();
  const pilih = async (f: File | undefined) => {
    if (!f) return;
    setSibuk(true);
    setGalat('');
    try {
      ubah(await unggahGambar(f, folder));
    } catch (e) {
      setGalat(pesanGalat(e));
    }
    setSibuk(false);
  };
  return (
    <div className="flex gap-4">
      <div className="grid h-32 w-26 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted text-muted-foreground">
        {alamat ? <img src={alamat} alt="" className="size-full object-cover" /> : <ImagePlus aria-hidden />}
      </div>
      <div className="grid content-start gap-2">
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-describedby={ket}
          disabled={sibuk}
          onChange={(e) => {
            void pilih(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="max-w-full text-sm file:mr-3 file:min-h-9 file:cursor-pointer file:rounded-md file:border file:border-input file:bg-card file:px-3 file:font-medium"
        />
        <p id={ket} className="text-sm text-muted-foreground" aria-live="polite">
          {sibuk ? 'Mengompres dan mengunggah...' : 'JPG, PNG, atau WebP. Otomatis dikecilkan.'}
        </p>
        {galat && (
          <p role="alert" className="text-sm text-destructive">
            {galat}
          </p>
        )}
        {path && (
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => ubah(null)}>
            Lepas foto
          </Button>
        )}
      </div>
    </div>
  );
}

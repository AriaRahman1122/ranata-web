import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Judul } from '@/components/bersama/Judul';

export const TidakAda = () => (
  <>
    <Judul teks="Halaman tidak ada" ket="Alamatnya mungkin salah ketik." />
    <Button asChild>
      <Link to="/">Ke ringkasan</Link>
    </Button>
  </>
);

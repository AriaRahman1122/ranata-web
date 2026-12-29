import { ExternalLink } from 'lucide-react';
import { waUrl } from '@ranata/shared';
import { Button } from '@/components/ui/button';

export const UjiTautan = ({ jenis, nilai, nama }: { jenis: string; nilai: string; nama: string }) => (
  <Button asChild variant="outline" size="sm" className="pointer-coarse:min-h-11">
    <a
      href={jenis === 'whatsapp' ? waUrl(nilai, 'Tes tautan dari admin Ranata.') : nilai}
      target="_blank"
      rel="noreferrer"
      aria-label={`Uji ${nama}`}
    >
      Uji <ExternalLink />
    </a>
  </Button>
);

import type { Bahasa } from './bahasa';
import { formatHarga, formatSatuan, jumlahkan, type Harga } from './harga';
import type { PublicBranch, PublicLink } from './skema';

export const waUrl = (nomor: string, pesan?: string) =>
  `https://wa.me/${nomor}${pesan ? `?text=${encodeURIComponent(pesan)}` : ''}`;

export const linkUrl = (link: Pick<PublicLink, 'kind' | 'value'>) =>
  link.kind === 'whatsapp' ? waUrl(link.value) : link.value;

/** 6281223556398 menjadi 0812-2355-6398, seperti orang menuliskannya. */
export function formatNomor(nomor: string) {
  const lokal = `0${nomor.replace(/^62/, '')}`;
  return lokal.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}

const tempat = (b: PublicBranch) => encodeURIComponent(b.maps_name ?? `${b.name}, ${b.address}`);

export const mapsUrl = (b: PublicBranch) => `https://www.google.com/maps/search/?api=1&query=${tempat(b)}`;

export const ruteUrl = (b: PublicBranch) =>
  `https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`;

export const mapsEmbedUrl = (b: PublicBranch, bahasa: Bahasa = 'id') =>
  `https://maps.google.com/maps?q=${b.latitude},${b.longitude}&z=17&hl=${bahasa}&output=embed`;

export interface ItemPilihan extends Harga {
  id: string;
  nama: string;
  unit: string | null;
  jumlah: number;
}

export function susunPesan(templat: string, items: readonly ItemPilihan[], bahasa: Bahasa = 'id') {
  const daftar = items
    .map((i, n) => {
      const satuan = formatSatuan(i.unit);
      const jumlah = i.jumlah > 1 ? ` x ${i.jumlah}${i.unit ? ` ${i.unit}` : ''}` : '';
      return `${n + 1}. ${i.nama}${jumlah} (${formatHarga(i, bahasa)}${satuan ? ` ${satuan}` : ''})`;
    })
    .join('\n');
  return templat.replaceAll('{daftar}', daftar).replaceAll('{total}', formatHarga(jumlahkan(items), bahasa));
}

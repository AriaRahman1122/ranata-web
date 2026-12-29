import type { Bahasa } from './bahasa';

const ZONA = 'Asia/Jakarta';

/** Price list terbit per bulan, jadi tanggal harinya sengaja tidak ditampilkan. */
export const formatBulan = (iso: string, bahasa: Bahasa = 'id') =>
  new Intl.DateTimeFormat(bahasa === 'en' ? 'en-GB' : 'id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: ZONA,
  }).format(new Date(iso));

export const formatWaktu = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: ZONA,
  }).format(new Date(iso));

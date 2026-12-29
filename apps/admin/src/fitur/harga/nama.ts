export type { BarisCsv } from '@ranata/shared';

export const namaVarian = (nama: string, label: string | null) => (label ? `${nama}, ${label}` : nama);

import type { Bahasa } from '@ranata/shared/bahasa';

export const bahasa: Bahasa = document.documentElement.lang === 'en' ? 'en' : 'id';
export const t = (id: string, en: string) => (bahasa === 'en' ? en : id);

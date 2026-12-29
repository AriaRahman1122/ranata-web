import { createHashRouter } from 'react-router';
import { AturSandi } from '@/fitur/auth/AturSandi';
import { LupaSandi } from '@/fitur/auth/LupaSandi';
import { Masuk } from '@/fitur/auth/Masuk';
import { HalamanEntitas } from '@/fitur/crud/HalamanEntitas';
import { FAQ, GALERI, KATEGORI, LANGKAH, LOKASI, PRODUK, TAUTAN, TIM } from '@/fitur/konten/definisi';
import { ProfilPerusahaan } from '@/fitur/konten/ProfilPerusahaan';
import { HalamanHarga } from '@/fitur/harga/HalamanHarga';
import { HalamanPaket } from '@/fitur/harga/HalamanPaket';
import { Kerangka } from '@/fitur/kerangka/Kerangka';
import { TidakAda } from '@/fitur/kerangka/TidakAda';
import { KeamananAkun } from '@/fitur/sistem/KeamananAkun';
import { Pengaturan } from '@/fitur/sistem/Pengaturan';
import { Pengguna } from '@/fitur/sistem/Pengguna';
import { Ringkasan } from '@/fitur/sistem/Ringkasan';
import { Riwayat } from '@/fitur/sistem/Riwayat';
import { Sampah } from '@/fitur/sistem/Sampah';
import { Terbitkan } from '@/fitur/sistem/Terbitkan';

/** Router hash: hosting statis tidak perlu aturan rewrite untuk alamat dalam admin. */
export const buatRouter = () =>
  createHashRouter([
    { path: '/masuk', element: <Masuk /> },
    { path: '/lupa-sandi', element: <LupaSandi /> },
    { path: '/atur-sandi', element: <AturSandi /> },
    {
      path: '/',
      element: <Kerangka />,
      children: [
        { index: true, element: <Ringkasan /> },
        { path: 'harga', element: <HalamanHarga /> },
        { path: 'paket', element: <HalamanPaket /> },
        { path: 'kategori', element: <HalamanEntitas key="kategori" def={KATEGORI} /> },
        { path: 'langkah', element: <HalamanEntitas key="langkah" def={LANGKAH} /> },
        { path: 'produk', element: <HalamanEntitas key="produk" def={PRODUK} /> },
        { path: 'tautan', element: <HalamanEntitas key="tautan" def={TAUTAN} /> },
        { path: 'profil', element: <ProfilPerusahaan /> },
        { path: 'lokasi', element: <HalamanEntitas key="lokasi" def={LOKASI} /> },
        { path: 'tim', element: <HalamanEntitas key="tim" def={TIM} /> },
        { path: 'galeri', element: <HalamanEntitas key="galeri" def={GALERI} /> },
        { path: 'faq', element: <HalamanEntitas key="faq" def={FAQ} /> },
        { path: 'terbitkan', element: <Terbitkan /> },
        { path: 'pengaturan', element: <Pengaturan /> },
        { path: 'riwayat', element: <Riwayat /> },
        { path: 'sampah', element: <Sampah /> },
        { path: 'pengguna', element: <Pengguna /> },
        { path: 'keamanan', element: <KeamananAkun /> },
        { path: '*', element: <TidakAda /> },
      ],
    },
  ]);

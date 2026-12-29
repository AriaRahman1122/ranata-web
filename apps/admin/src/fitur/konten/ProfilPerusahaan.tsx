import { Judul } from '@/components/bersama/Judul';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { duaBahasa } from '@/fitur/crud/kolom';
import { usePengaturan } from '@/lib/data';
import { FormPengaturan } from './FormPengaturan';

export function ProfilPerusahaan() {
  const q = usePengaturan();
  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  return (
    <>
      <Judul
        teks="Profil perusahaan"
        ket="Bagian yang kosong tidak ditampilkan di situs. Isi hanya yang sudah pasti."
      />
      <FormPengaturan
        kunci="company"
        judul="Profil"
        nilai={q.data.company}
        kolom={[
          { nama: 'legal_name', jenis: 'teks', label: 'Nama resmi' },
          ...duaBahasa({ nama: 'tagline', jenis: 'teks', label: 'Keterangan singkat' }),
          ...duaBahasa({ nama: 'about', jenis: 'paragraf', label: 'Tentang perusahaan' }),
          { nama: 'license_number', jenis: 'teks', label: 'Nomor izin klinik' },
          ...duaBahasa({ nama: 'history', jenis: 'paragraf', label: 'Sejarah singkat' }),
          ...duaBahasa({ nama: 'vision', jenis: 'paragraf', label: 'Visi' }),
          ...duaBahasa({
            nama: 'mission',
            jenis: 'paragraf',
            label: 'Misi',
            bantuan: 'Pisahkan tiap poin dengan baris baru.',
          }),
        ]}
      />
    </>
  );
}

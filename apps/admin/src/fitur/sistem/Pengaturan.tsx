import { susunPesan, synonymsSchema } from '@ranata/shared';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Memuat } from '@/components/bersama/Keadaan';
import { FormPengaturan } from '@/fitur/konten/FormPengaturan';
import { duaBahasa } from '@/fitur/crud/kolom';
import { usePengaturan } from '@/lib/data';

const CONTOH = [
  { id: '1', nama: 'IPL Hair Removal, Ketiak', unit: null, price: 99000, price_max: null, jumlah: 1 },
  { id: '2', nama: 'Inject Acne', unit: 'titik', price: 50000, price_max: 100000, jumlah: 3 },
];
const satu = { ke: (v: unknown) => ({ isi: v }), dari: (v: Record<string, unknown>) => v.isi };

export function Pengaturan() {
  const q = usePengaturan();
  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  const d = q.data;
  return (
    <>
      <Judul
        teks="Pengaturan"
        ket="Setiap bagian disimpan sendiri-sendiri dan baru tayang setelah diterbitkan."
      />
      <div className="grid gap-6">
        <FormPengaturan
          kunci="announcement"
          judul="Pengumuman"
          ket="Satu baris di bagian paling atas situs. Contoh: libur tanggal tertentu."
          nilai={d.announcement}
          kolom={[
            { nama: 'aktif', jenis: 'terbit', label: 'Tampilkan pengumuman' },
            ...duaBahasa({ nama: 'teks', jenis: 'teks', label: 'Teks pengumuman' }),
          ]}
        />
        <FormPengaturan
          kunci="show_normal_price"
          judul="Harga normal (harga coret)"
          ket="Permenkes 1787/2010 Pasal 5 melarang promosi diskon untuk layanan kesehatan. Nyalakan hanya setelah disetujui dokter penanggung jawab."
          nilai={d.show_normal_price}
          bungkus={satu}
          kolom={[{ nama: 'isi', jenis: 'terbit', label: 'Tampilkan harga normal yang dicoret' }]}
        />
        <FormPengaturan
          kunci="whatsapp_template"
          judul="Pesan WhatsApp"
          ket="Dipakai saat pengunjung mengirim daftar pilihannya. {daftar} dan {total} diisi otomatis."
          nilai={d.whatsapp_template}
          bungkus={satu}
          kolom={[{ nama: 'isi', jenis: 'paragraf', label: 'Templat pesan' }]}
          sisipan={(v) => (
            <div>
              <p className="mb-1 text-sm font-medium">Contoh hasilnya</p>
              <p className="rounded-md bg-muted p-3 whitespace-pre-wrap">
                {susunPesan(String(v.isi ?? ''), CONTOH)}
              </p>
            </div>
          )}
        />
        <FormPengaturan
          kunci="whatsapp_template_en"
          judul="Pesan WhatsApp (Inggris)"
          ket="Dipakai pengunjung situs versi Inggris. Nama treatment di dalamnya tetap nama aslinya, supaya mudah kamu kenali."
          nilai={d.whatsapp_template_en}
          bungkus={satu}
          kolom={[{ nama: 'isi', jenis: 'paragraf', label: 'Templat pesan Inggris' }]}
        />
        <FormPengaturan
          kunci="search_synonyms"
          judul="Sinonim pencarian"
          ket="Supaya kata sehari-hari menemukan nama treatment. Tulis satu per baris, contoh: bopeng = scar"
          nilai={d.search_synonyms}
          bungkus={{
            ke: (v) => ({
              isi: synonymsSchema
                .parse(v)
                .map((s) => `${s.kata} = ${s.sinonim.join(', ')}`)
                .join('\n'),
            }),
            dari: (v) =>
              String(v.isi)
                .split('\n')
                .filter((b) => b.trim())
                .map((b) => {
                  const [kata = '', sinonim = ''] = b.split('=');
                  return {
                    kata: kata.trim(),
                    sinonim: sinonim
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean),
                  };
                }),
          }}
          kolom={[{ nama: 'isi', jenis: 'paragraf', label: 'Daftar sinonim' }]}
        />
        <FormPengaturan
          kunci="seo"
          judul="Tampilan di Google"
          ket="Judul dan ringkasan halaman beranda di hasil pencarian. Halaman lain dibuat otomatis dari datanya."
          nilai={d.seo}
          kolom={[
            ...duaBahasa({ nama: 'title', jenis: 'teks', label: 'Judul', bantuan: 'Maksimal 70 huruf.' }),
            ...duaBahasa({
              nama: 'description',
              jenis: 'paragraf',
              label: 'Ringkasan',
              bantuan: '50 sampai 170 huruf.',
            }),
          ]}
        />
      </div>
    </>
  );
}

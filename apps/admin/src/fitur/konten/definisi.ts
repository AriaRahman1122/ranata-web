import type { z } from 'zod';
import {
  LINK_KINDS,
  PRODUCT_GROUPS,
  branchInput,
  categoryInput,
  faqInput,
  formatNomor,
  galleryInput,
  linkInput,
  productInput,
  stepInput,
  teamInput,
  type LinkKind,
  type ProductGroup,
} from '@ranata/shared';
import { duaBahasa, type Definisi, type Nilai } from '@/fitur/crud/kolom';

const s = (v: unknown) => (typeof v === 'string' ? v : '');
/** Form memegang nilai sebagai Record; Zod tetap memeriksa bentuk aslinya saat disimpan. */
const skema = (z: z.ZodType) => z as z.ZodType<Nilai, Nilai>;
const TERBIT = {
  nama: 'is_published',
  jenis: 'terbit',
  label: 'Tampilkan di situs',
  bantuan: 'Baru terlihat pengunjung setelah kamu menekan Terbitkan.',
} as const;

export const KATEGORI: Definisi = {
  tabel: 'categories',
  judul: 'Kategori',
  satuan: 'Kategori',
  ket: 'Setiap kategori yang tampil punya halaman sendiri di situs. Kategori yang disembunyikan ikut menyembunyikan semua isinya.',
  kosong: 'Tambahkan kategori pertama, lalu isi harganya di menu Treatment & harga.',
  skema: skema(categoryInput),
  awal: { kind: 'treatment', image_path: null, is_published: false },
  nama: (b) => s(b.name),
  rincian: (b) =>
    [b.kind === 'package' ? 'Paket' : 'Treatment', `/harga/${s(b.slug)}`, s(b.internal_note)]
      .filter(Boolean)
      .join('. '),
  unik: ['name', 'slug'],
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama kategori' },
    {
      nama: 'slug',
      jenis: 'slug',
      sumber: 'name',
      label: 'Alamat halaman',
      bantuan: 'Muncul di tautan, contoh: pico-laser. Mengubahnya membuat tautan lama tidak berfungsi.',
    },
    {
      nama: 'kind',
      jenis: 'pilih',
      label: 'Isi kategori',
      opsi: { treatment: 'Treatment per area', package: 'Paket' },
    },
    ...duaBahasa({
      nama: 'description',
      jenis: 'paragraf',
      label: 'Penjelasan',
      bantuan: 'Boleh kosong. Hindari janji hasil.',
    }),
    ...duaBahasa({ nama: 'note', jenis: 'teks', label: 'Catatan untuk pengunjung' }),
    {
      nama: 'image_path',
      jenis: 'gambar',
      folder: 'situs',
      label: 'Gambar',
      bantuan: 'Tampil di samping harga dan di cetakan. Pakai gambar alat atau proses, bukan foto pasien.',
    },
    {
      nama: 'internal_note',
      jenis: 'paragraf',
      label: 'Catatan internal',
      bantuan: 'Hanya terlihat di admin.',
    },
    TERBIT,
  ],
};

export const LANGKAH: Definisi = {
  tabel: 'treatment_steps',
  judul: 'Langkah treatment',
  satuan: 'Langkah',
  ket: 'Urutan pengerjaan yang tampil di halaman kategori, misalnya 10 langkah Facial Basic. Langkah dengan rangkaian yang sama dikelompokkan dan diberi nomor otomatis.',
  kosong: 'Tambahkan langkah pertama, lalu geser urutannya dengan tombol panah.',
  skema: skema(stepInput),
  awal: { image_path: null, is_published: true },
  nama: (b) => s(b.name),
  rincian: (b) => [s(b.group_name), s(b.detail)].filter(Boolean).join('. '),
  kolom: [
    { nama: 'category_id', jenis: 'kategori', label: 'Kategori' },
    {
      nama: 'group_name',
      jenis: 'teks',
      label: 'Rangkaian',
      bantuan: 'Contoh: Facial Basic. Tulis sama persis untuk semua langkah di rangkaian itu.',
    },
    { nama: 'name', jenis: 'teks', label: 'Nama langkah' },
    ...duaBahasa({
      nama: 'detail',
      jenis: 'teks',
      label: 'Penjelasan singkat',
      bantuan: 'Boleh kosong. Tulis apa yang dilakukan, bukan janji hasil.',
    }),
    { nama: 'image_path', jenis: 'gambar', folder: 'situs', label: 'Gambar' },
    TERBIT,
  ],
};

export const PRODUK: Definisi = {
  tabel: 'products',
  judul: 'Produk',
  satuan: 'Produk',
  ket: 'Harga produk tidak ditulis di situs, pembeli diarahkan ke Shopee.',
  kosong: 'Tambahkan produk beserta foto dan tautan Shopee-nya.',
  skema: skema(productInput),
  awal: { product_group: 'harian', is_published: false },
  nama: (b) => s(b.name),
  rincian: (b) =>
    [PRODUCT_GROUPS[b.product_group as ProductGroup], s(b.size_label)].filter(Boolean).join(', '),
  unik: ['name', 'slug'],
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama produk' },
    { nama: 'slug', jenis: 'slug', sumber: 'name', label: 'Alamat singkat' },
    { nama: 'product_group', jenis: 'pilih', label: 'Kelompok', opsi: PRODUCT_GROUPS },
    { nama: 'size_label', jenis: 'teks', label: 'Ukuran', bantuan: 'Contoh: 10 g atau 100 ml.' },
    ...duaBahasa({
      nama: 'description',
      jenis: 'paragraf',
      label: 'Deskripsi',
      bantuan: 'Hindari klaim BPOM, Halal, atau aman untuk ibu hamil sebelum ada buktinya.',
    }),
    { nama: 'shopee_url', jenis: 'teks', label: 'Tautan Shopee' },
    { nama: 'image_path', jenis: 'gambar', folder: 'produk', label: 'Foto' },
    {
      nama: 'image_alt',
      jenis: 'teks',
      label: 'Keterangan foto',
      bantuan: 'Dibacakan untuk pengunjung yang tidak bisa melihat foto.',
    },
    TERBIT,
  ],
};

export const TAUTAN: Definisi = {
  tabel: 'links',
  judul: 'Tautan & kontak',
  satuan: 'Tautan',
  ket: 'Nomor WhatsApp dan akun media sosial. Tekan Uji setelah mengubah untuk memastikan tujuannya benar.',
  kosong: 'Tambahkan nomor WhatsApp klinik lebih dulu.',
  skema: skema(linkInput),
  awal: { kind: 'whatsapp', is_published: true },
  nama: (b) => s(b.label),
  rincian: (b) => (b.kind === 'whatsapp' ? formatNomor(s(b.value)) : s(b.value)),
  unik: ['label', 'key'],
  kolom: [
    ...duaBahasa({ nama: 'label', jenis: 'teks', label: 'Nama yang tampil' }),
    {
      nama: 'key',
      jenis: 'slug',
      sumber: 'label',
      label: 'Kode',
      bantuan:
        'Dipakai situs untuk menaruh tautan di tempat yang tepat. Jangan ubah kode bawaan seperti wa-klinik.',
    },
    { nama: 'kind', jenis: 'pilih', label: 'Jenis', opsi: LINK_KINDS satisfies Record<LinkKind, string> },
    {
      nama: 'value',
      jenis: 'teks',
      label: 'Nomor atau alamat',
      bantuan: 'WhatsApp: 6281223556398. Lainnya: tautan lengkap diawali https://.',
    },
    ...duaBahasa({ nama: 'description', jenis: 'teks', label: 'Keterangan singkat' }),
    TERBIT,
  ],
};

export const LOKASI: Definisi = {
  tabel: 'branches',
  judul: 'Lokasi & jam buka',
  satuan: 'Lokasi',
  ket: 'Urutan pertama tampil sebagai cabang utama, sisanya di Cabang lain pada halaman Kontak. Minimal satu lokasi harus tampil.',
  kosong: 'Tambahkan alamat klinik.',
  skema: skema(branchInput),
  awal: { opening_hours: [], is_published: true },
  nama: (b) => s(b.name),
  rincian: (b) => `${s(b.address)}, ${s(b.city)}`,
  unik: ['name'],
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama tempat' },
    { nama: 'maps_name', jenis: 'teks', label: 'Nama di Google Maps' },
    { nama: 'address', jenis: 'teks', label: 'Alamat' },
    { nama: 'city', jenis: 'teks', label: 'Kota' },
    { nama: 'province', jenis: 'teks', label: 'Provinsi' },
    {
      nama: 'latitude',
      jenis: 'angka',
      label: 'Latitude',
      bantuan: 'Klik kanan titik di Google Maps untuk menyalin koordinat.',
    },
    { nama: 'longitude', jenis: 'angka', label: 'Longitude' },
    ...duaBahasa({
      nama: 'directions',
      jenis: 'paragraf',
      label: 'Cara datang',
      bantuan: 'Contoh: patokan, tempat parkir, angkot yang lewat.',
    }),
    {
      nama: 'opening_hours',
      jenis: 'jam',
      label: 'Jam buka',
      bantuan: 'Kalau semua hari tutup, jam buka tidak ditampilkan di situs.',
    },
    TERBIT,
  ],
};

export const TIM: Definisi = {
  tabel: 'team_members',
  judul: 'Tim',
  satuan: 'Anggota tim',
  ket: 'Dokter dan staf yang ditampilkan di halaman Tentang.',
  kosong: 'Bagian Tim baru muncul di situs setelah ada satu anggota yang ditampilkan.',
  skema: skema(teamInput),
  awal: { is_published: false },
  nama: (b) => s(b.name),
  rincian: (b) => s(b.position),
  unik: ['name'],
  kolom: [
    { nama: 'name', jenis: 'teks', label: 'Nama lengkap dan gelar' },
    ...duaBahasa({ nama: 'position', jenis: 'teks', label: 'Jabatan' }),
    { nama: 'license_number', jenis: 'teks', label: 'Nomor izin praktik (SIP/STR)' },
    ...duaBahasa({ nama: 'bio', jenis: 'paragraf', label: 'Profil singkat' }),
    { nama: 'image_path', jenis: 'gambar', folder: 'tim', label: 'Foto' },
    TERBIT,
  ],
};

export const GALERI: Definisi = {
  tabel: 'gallery',
  judul: 'Galeri',
  satuan: 'Foto',
  ket: 'Foto asli klinik dan ruangan. Jangan memasang foto pasien tanpa izin tertulis.',
  kosong: 'Bagian Suasana klinik baru muncul di situs setelah ada foto yang ditampilkan.',
  skema: skema(galleryInput),
  awal: { is_published: false },
  nama: (b) => s(b.image_alt),
  rincian: (b) => s(b.caption),
  kolom: [
    { nama: 'image_path', jenis: 'gambar', folder: 'galeri', label: 'Foto' },
    ...duaBahasa({
      nama: 'image_alt',
      jenis: 'teks',
      label: 'Isi foto',
      bantuan: 'Contoh: Ruang tunggu lantai satu.',
    }),
    ...duaBahasa({ nama: 'caption', jenis: 'teks', label: 'Teks di bawah foto' }),
    TERBIT,
  ],
};

export const FAQ: Definisi = {
  tabel: 'faqs',
  judul: 'FAQ',
  satuan: 'Pertanyaan',
  ket: 'Pertanyaan yang sering masuk ke WhatsApp, tampil di halaman Tentang.',
  kosong: 'Tulis satu pertanyaan yang paling sering ditanyakan pasien.',
  skema: skema(faqInput),
  awal: { is_published: false },
  nama: (b) => s(b.question),
  rincian: (b) => s(b.answer),
  kolom: [
    ...duaBahasa({ nama: 'question', jenis: 'teks', label: 'Pertanyaan' }),
    ...duaBahasa({ nama: 'answer', jenis: 'paragraf', label: 'Jawaban' }),
    TERBIT,
  ],
};

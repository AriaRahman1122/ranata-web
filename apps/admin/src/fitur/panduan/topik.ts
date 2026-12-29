import { MENU } from '@/fitur/kerangka/menu';
import data from './gambar.json';

export interface Langkah {
  id: string;
  judul: string;
  teks: string;
}
export interface Topik {
  id: string;
  /** Halaman admin yang dijelaskan. Null untuk topik umum. */
  ke: string | null;
  judul: string;
  ringkas: string;
  /** Nomor langkah menunjuk kotak bernomor sama di gambar. */
  langkah: Langkah[];
  tips: string[];
  khususOwner?: boolean;
}
export interface Tanda {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Gambar {
  berkas: string;
  lebar: number;
  tinggi: number;
  tanda: Tanda[];
}

/** Dibuat `pnpm panduan:gambar`, jadi posisi kotaknya selalu cocok dengan tampilan admin saat itu. */
export const GAMBAR = data as Record<string, Gambar[]>;

const menu = MENU.flatMap((g) => g.isi);
const halaman = (ke: string, isi: Pick<Topik, 'ringkas' | 'langkah' | 'tips'>): Topik => {
  const m = menu.find((x) => x.ke === ke)!;
  return { id: ke.slice(1) || 'ringkasan', ke, judul: m.teks, khususOwner: m.khususOwner, ...isi };
};
const l = (id: string, judul: string, teks: string): Langkah => ({ id, judul, teks });

export const TOPIK: Topik[] = [
  {
    id: 'mulai',
    ke: null,
    judul: 'Mulai dari sini',
    ringkas:
      'Admin ini dipakai untuk mengubah harga dan isi situs. Perubahan disimpan sebagai draf dulu, dan baru dilihat pengunjung setelah kamu menerbitkannya.',
    langkah: [
      l(
        'menu',
        'Menu',
        'Pilih bagian yang mau diubah. Di HP, menu dibuka lewat tombol tiga garis di kiri atas.',
      ),
      l(
        'draf',
        'Jumlah draf',
        'Menunjukkan berapa perubahan yang sudah disimpan tetapi belum dilihat pengunjung.',
      ),
      l(
        'terbitkan',
        'Terbitkan',
        'Buka halaman pratinjau untuk memeriksa perubahan, lalu tayangkan ke situs.',
      ),
      l('panduan', 'Panduan', 'Membuka jendela ini kapan saja, dari halaman mana pun.'),
      l('panduan-halaman', 'Panduan halaman', 'Langsung ke penjelasan halaman yang sedang kamu buka.'),
      l('situs', 'Lihat situs', 'Membuka situs seperti yang dilihat pengunjung, di tab baru.'),
    ],
    tips: [
      'Urutannya selalu sama: ubah, simpan, periksa, terbitkan.',
      'Salah ubah? Buka Riwayat perubahan untuk mengembalikan nilai lama.',
      'Selama belum diterbitkan, situs tetap menampilkan data yang lama.',
    ],
  },
  {
    id: 'bahasa',
    ke: null,
    judul: 'Bahasa Inggris',
    ringkas:
      'Situs punya versi Indonesia dan Inggris. Tombol, judul, dan menu sudah diterjemahkan. Yang perlu kamu isi hanya teks buatanmu sendiri, lewat isian bertanda (Inggris).',
    langkah: [
      l(
        'nama',
        'Nama tidak diterjemahkan',
        'Nama produk, treatment, dan paket ditulis sama persis di dua bahasa.',
      ),
      l('indonesia', 'Isian Indonesia', 'Teks yang tampil di situs versi Indonesia.'),
      l(
        'inggris',
        'Isian (Inggris)',
        'Terjemahannya. Kalau dikosongkan, situs Inggris memakai teks Indonesianya.',
      ),
    ],
    tips: [
      'Setelah mengubah teks Indonesia, periksa juga isian Inggrisnya supaya artinya tetap sama.',
      'Area di daftar harga mendapat arti otomatis di situs Inggris, misalnya "Ketiak (underarms)".',
      'Pengunjung mengganti bahasa lewat tombol ID | EN di bagian atas situs.',
    ],
  },
  halaman('/', {
    ringkas:
      'Halaman pertama setelah masuk: apa yang belum tayang, dan harga mana yang masih perlu dipastikan.',
    langkah: [
      l('draf', 'Perubahan belum tayang', 'Tekan Periksa & terbitkan untuk melanjutkan.'),
      l('isi', 'Isi daftar harga', 'Tekan salah satu baris untuk membuka daftarnya, sudah tersaring.'),
      l('cepat', 'Mau mengerjakan apa?', 'Jalan pintas ke pekerjaan yang paling sering.'),
      l(
        'cek',
        'Harga yang perlu dicek',
        'Harga yang masih punya catatan. Pengunjung tidak melihat catatan ini.',
      ),
    ],
    tips: ['Mulai dari harga yang perlu dicek, karena di situlah kemungkinan salahnya paling besar.'],
  }),
  halaman('/terbitkan', {
    ringkas: 'Di sini perubahanmu diperiksa terakhir kali sebelum dilihat semua pengunjung.',
    langkah: [
      l(
        'perubahan',
        'Daftar perubahan',
        'Nilai lama dicoret, nilai baru ditebalkan. Pastikan angkanya benar.',
      ),
      l(
        'tab',
        'Daftar harga dan Riwayat terbit',
        'Lihat daftar harga utuh, atau penerbitan yang sudah lewat.',
      ),
      l('tombol', 'Terbitkan sekarang', 'Situs dibangun ulang. Biasanya selesai dalam beberapa menit.'),
    ],
    tips: [
      'Kamu boleh menutup halaman selama situs dibangun. Prosesnya tetap jalan.',
      'Statusnya Gagal? Situs lama tetap tayang. Coba terbitkan sekali lagi, lalu hubungi pengelola teknis kalau masih gagal.',
    ],
  }),
  halaman('/harga', {
    ringkas: 'Semua harga treatment dan paket dalam satu tabel. Angkanya bisa diubah langsung di sini.',
    langkah: [
      l('cari', 'Cari dan saring', 'Ketik nama treatment, atau pilih kategori dan statusnya.'),
      l(
        'harga',
        'Ubah harga',
        'Ketik angka baru lalu tekan Enter. Tertinggi hanya diisi kalau harganya berupa kisaran.',
      ),
      l('tampil', 'Tampil', 'Matikan untuk menyembunyikan harga dari situs tanpa menghapusnya.'),
      l('baris', 'Menu titik tiga', 'Edit lengkap, tambah varian, duplikat, atau hapus.'),
      l('tambah', 'Tambah treatment', 'Isi nama dan kategorinya dulu, lalu harganya.'),
      l(
        'massal',
        'Ubah massal',
        'Naikkan atau turunkan banyak harga sekaligus. Yang diubah hanya baris yang dicentang atau tersaring.',
      ),
      l('csv', 'Ekspor dan Impor', 'Ubah harga lewat Excel. Jangan mengubah kolom id.'),
      l('m-atur', 'Atur kenaikannya', 'Pilih naik atau turun, dalam persen atau rupiah, lalu pembulatannya.'),
      l(
        'm-lihat',
        'Periksa hasilnya',
        'Harga lama dan baru ditulis berdampingan. Belum ada yang tersimpan sampai kamu menekan Simpan.',
      ),
    ],
    tips: [
      'Kolom Normal tidak tampil di situs selama harga coret dimatikan di Pengaturan.',
      'Mengubah harga di sini belum mengubah situs. Terbitkan setelah selesai.',
    ],
  }),
  halaman('/paket', {
    ringkas: 'Paket adalah gabungan beberapa treatment dengan satu harga.',
    langkah: [
      l('tambah', 'Tambah paket', 'Isi nama, kategori, harga, dan isi paketnya. Satu baris untuk satu isi.'),
      l('baris', 'Edit paket', 'Tekan nama paket untuk mengubah harga atau isinya.'),
      l('tampil', 'Tampilkan', 'Matikan untuk menyembunyikan paket dari situs.'),
    ],
    tips: ['Harga paket juga bisa diubah cepat dari menu Treatment & harga.'],
  }),
  halaman('/kategori', {
    ringkas: 'Kategori mengelompokkan harga. Setiap kategori punya halaman sendiri di situs.',
    langkah: [
      l(
        'baris',
        'Edit kategori',
        'Tekan namanya untuk mengubah nama, penjelasan, atau catatan untuk pengunjung.',
      ),
      l('tampil', 'Tampilkan', 'Kategori yang disembunyikan ikut menyembunyikan semua harga di dalamnya.'),
      l('menu', 'Urutan', 'Naikkan atau Turunkan mengatur urutannya di situs.'),
      l('tambah', 'Tambah kategori', 'Kategori baru belum muncul di situs sampai punya minimal satu harga.'),
    ],
    tips: ['Hindari mengubah Alamat halaman. Tautan lama yang sudah dibagikan akan berhenti berfungsi.'],
  }),
  halaman('/langkah', {
    ringkas: 'Urutan pengerjaan treatment yang tampil bergambar dan bernomor di situs dan di cetakan.',
    langkah: [
      l('baris', 'Nama langkah', 'Tekan untuk mengubah nama, penjelasan, atau gambarnya.'),
      l('tampil', 'Tampil', 'Matikan untuk menyembunyikan satu langkah. Nomor sisanya menyesuaikan.'),
      l('menu', 'Menu titik tiga', 'Geser naik atau turun, duplikat, atau hapus.'),
      l(
        'tambah',
        'Tambah langkah',
        'Pilih kategorinya, lalu tulis rangkaian yang sama dengan langkah lain di grupnya.',
      ),
    ],
    tips: [
      'Langkah dengan tulisan rangkaian yang sama dikelompokkan. Beda satu huruf saja jadi kelompok baru.',
      'Tulis apa yang dikerjakan, bukan janji hasil.',
      'Pakai gambar alat atau proses. Jangan memakai foto pasien tanpa izin tertulis.',
    ],
  }),
  halaman('/produk', {
    ringkas: 'Produk Ranata Skincare. Harganya tidak ditulis di situs, karena pembeli diarahkan ke Shopee.',
    langkah: [
      l('baris', 'Edit produk', 'Tekan nama produk untuk membuka formulirnya.'),
      l('tampil', 'Tampilkan', 'Matikan kalau produknya sedang tidak dijual.'),
      l('tambah', 'Tambah produk', 'Siapkan foto dan tautan Shopee-nya lebih dulu.'),
      l('f-shopee', 'Tautan Shopee', 'Salin dari tombol Bagikan di aplikasi Shopee.'),
      l('f-foto', 'Foto', 'Pilih foto tegak dan terang. Ukurannya dikecilkan otomatis.'),
    ],
    tips: [
      'Gambar bawaan adalah ilustrasi kemasan. Gantilah dengan foto asli begitu ada.',
      'Jangan menulis klaim BPOM, Halal, atau aman untuk ibu hamil sebelum ada buktinya.',
    ],
  }),
  halaman('/tautan', {
    ringkas: 'Nomor WhatsApp, media sosial, dan toko yang dipakai di seluruh situs.',
    langkah: [
      l('baris', 'Edit tautan', 'Tekan namanya untuk mengganti nomor atau alamat.'),
      l('uji', 'Uji', 'Membuka tujuannya di tab baru. Selalu tekan setelah mengubah.'),
      l('tampil', 'Tampilkan', 'Matikan kalau akun atau nomornya sudah tidak dipakai.'),
    ],
    tips: [
      'Tulis nomor WhatsApp diawali 62, tanpa tanda + dan tanpa spasi.',
      'Kode bawaan seperti wa-klinik jangan diubah, karena situs memakainya untuk menaruh tombol di tempat yang tepat.',
    ],
  }),
  halaman('/profil', {
    ringkas: 'Isi halaman Tentang di situs, dalam bahasa Indonesia dan Inggris.',
    langkah: [
      l('nama', 'Nama resmi', 'Tampil sama di dua bahasa.'),
      l('indonesia', 'Tentang perusahaan', 'Satu atau dua kalimat tentang perusahaan.'),
      l('inggris', 'Versi Inggris', 'Tampil di situs versi Inggris.'),
    ],
    tips: [
      'Sejarah, visi, misi, dan nomor izin baru muncul di situs setelah diisi.',
      'Isi hanya hal yang sudah pasti dan bisa dibuktikan.',
    ],
  }),
  halaman('/lokasi', {
    ringkas: 'Alamat, titik peta, dan jam buka klinik.',
    langkah: [
      l('f-koordinat', 'Titik peta', 'Klik kanan lokasi klinik di Google Maps, lalu salin dua angkanya.'),
      l('f-arah', 'Cara datang', 'Tulis patokan atau tempat parkir supaya pengunjung tidak bingung.'),
      l('f-jam', 'Jam buka', 'Jam buka baru tampil di situs setelah minimal satu hari diisi.'),
    ],
    tips: [
      'Lokasi paling atas tampil sebagai cabang utama. Cabang berikutnya cukup ditambahkan di bawahnya, lalu muncul di halaman Kontak.',
      'Minimal satu lokasi harus tampil. Tanpa itu, situs tidak bisa diterbitkan.',
    ],
  }),
  halaman('/tim', {
    ringkas: 'Dokter dan staf yang diperkenalkan di halaman Tentang.',
    langkah: [
      l('tambah', 'Tambah anggota tim', 'Isi nama dengan gelar, jabatan, nomor izin praktik, dan foto.'),
    ],
    tips: ['Bagian Tim belum terlihat di situs sampai ada satu anggota yang ditampilkan.'],
  }),
  halaman('/galeri', {
    ringkas: 'Foto klinik dan ruangan untuk halaman Tentang.',
    langkah: [l('tambah', 'Tambah foto', 'Unggah foto asli, lalu jelaskan isinya dengan singkat.')],
    tips: ['Jangan memasang foto pasien, atau foto sebelum dan sesudah perawatan.'],
  }),
  halaman('/faq', {
    ringkas: 'Pertanyaan yang sering masuk ke WhatsApp beserta jawabannya.',
    langkah: [l('tambah', 'Tambah pertanyaan', 'Tulis seperti pasien menanyakannya, lalu jawab singkat.')],
    tips: ['Satu pertanyaan yang dijawab di situs mengurangi satu chat yang harus dibalas admin.'],
  }),
  halaman('/pengaturan', {
    ringkas: 'Pengaturan yang berlaku untuk seluruh situs. Setiap kotak disimpan sendiri-sendiri.',
    langkah: [
      l('pengumuman', 'Pengumuman', 'Satu baris di paling atas situs, misalnya saat klinik libur.'),
      l('coret', 'Harga coret', 'Biarkan mati sampai disetujui dokter penanggung jawab.'),
      l(
        'wa',
        'Pesan WhatsApp',
        'Pesan yang terisi otomatis saat pengunjung mengirim pilihannya. {daftar} dan {total} jangan dihapus.',
      ),
    ],
    tips: [
      'Sinonim membantu pencarian. Kalau orang sering mengetik kata yang tidak ada di daftar harga, tambahkan di sana.',
    ],
  }),
  halaman('/riwayat', {
    ringkas: 'Catatan siapa mengubah apa dan kapan, lengkap dengan nilai lamanya.',
    langkah: [
      l('saring', 'Saring', 'Tampilkan hanya harga, produk, atau data lain.'),
      l('baris', 'Satu perubahan', 'Nilai sebelum dan sesudah diubah.'),
      l('pulihkan', 'Pulihkan', 'Mengembalikan data ke nilai lamanya sebagai draf.'),
    ],
    tips: ['Setelah memulihkan, terbitkan lagi supaya situs ikut berubah.'],
  }),
  halaman('/sampah', {
    ringkas: 'Data yang dihapus menunggu di sini, jadi salah hapus masih bisa diperbaiki.',
    langkah: [
      l('pulihkan', 'Pulihkan', 'Mengembalikan data ke tempat semula.'),
      l('permanen', 'Hapus permanen', 'Hanya owner. Tidak bisa dibatalkan dari Sampah.'),
    ],
    tips: ['Kalau hanya ingin menyembunyikan sementara, matikan sakelar Tampilkan. Tidak perlu dihapus.'],
  }),
  halaman('/pengguna', {
    ringkas: 'Orang yang boleh masuk ke admin ini. Hanya owner yang bisa membukanya.',
    langkah: [
      l('undang', 'Undang pengguna', 'Mereka menerima email untuk membuat kata sandi sendiri.'),
      l('peran', 'Peran', 'Editor mengubah isi dan menerbitkan. Owner juga mengatur pengguna.'),
      l('aktif', 'Aktif', 'Matikan kalau orangnya sudah tidak bekerja di sini. Aksesnya langsung berhenti.'),
    ],
    tips: ['Beri setiap orang akun sendiri, supaya Riwayat perubahan mencatat nama yang benar.'],
  }),
  halaman('/keamanan', {
    ringkas: 'Menjaga akunmu sendiri: kode dari HP saat masuk, kata sandi, dan perangkat yang masih terbuka.',
    langkah: [
      l(
        'dua',
        'Verifikasi dua langkah',
        'Tekan Aktifkan, pindai kode QR dengan aplikasi autentikator, lalu ketik kodenya.',
      ),
      l('sandi', 'Ganti kata sandi', 'Minimal 12 karakter. Jangan memakai kata sandi dari akun lain.'),
      l('semua', 'Keluar dari semua perangkat', 'Dipakai kalau HP atau komputermu hilang.'),
    ],
    tips: [
      'Owner sebaiknya selalu menyalakan verifikasi dua langkah, karena akunnya bisa mengubah segalanya.',
      'Admin keluar sendiri setelah 60 menit tidak dipakai.',
      'Ganti HP? Matikan dulu verifikasinya di HP lama, lalu aktifkan lagi di HP baru.',
    ],
  }),
];
export const TOPIK_AWAL = TOPIK[0]!.id;

export const topikUntuk = (jalur: string) => TOPIK.find((t) => t.ke === jalur)?.id ?? null;

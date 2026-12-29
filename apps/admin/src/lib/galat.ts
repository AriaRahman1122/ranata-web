interface MiripGalat {
  code?: string;
  message?: string;
  status?: number;
}

const KODE: Record<string, string> = {
  '23505': 'Nama atau alamat (slug) ini sudah dipakai data lain. Ganti dulu, atau cek di Sampah.',
  '23503': 'Data ini masih dipakai data lain, jadi belum bisa dihapus.',
  '23514': 'Ada isian yang tidak sesuai aturan. Periksa lagi harga, tautan, dan nomornya.',
  '42501': 'Akunmu tidak punya izin untuk ini. Minta owner melakukannya.',
  PGRST301: 'Sesi sudah habis. Masuk lagi, lalu ulangi.',
  invalid_credentials: 'Email atau kata sandi salah.',
  weak_password: 'Kata sandi terlalu mudah ditebak. Pakai minimal 12 karakter.',
  mfa_verification_failed: 'Kodenya salah atau sudah kedaluwarsa. Pakai kode yang sedang tampil di aplikasi.',
  insufficient_aal: 'Masukkan kode verifikasi dua langkah dulu. Keluar, lalu masuk lagi.',
  same_password: 'Kata sandi baru harus berbeda dari yang lama.',
  over_email_send_rate_limit: 'Email sudah terlalu sering dikirim. Tunggu satu jam, lalu coba lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
};

/** Pesan yang memberi tahu langkah berikutnya, bukan teks mentah dari server. */
export function pesanGalat(e: unknown): string {
  const g: MiripGalat = typeof e === 'object' && e !== null ? e : {};
  if (g.code && KODE[g.code]) return KODE[g.code]!;
  // P0001 adalah pesan yang ditulis sendiri di fungsi database, sudah berbahasa Indonesia.
  if (g.code === 'P0001' && g.message) return g.message;
  if (!navigator.onLine || /fetch|network|load failed/i.test(g.message ?? '')) {
    return 'Tidak bisa terhubung ke server. Periksa internet, lalu coba lagi.';
  }
  return 'Belum berhasil karena gangguan di server. Coba lagi sebentar lagi.';
}

/**
 * Gambar di halaman dimuat saat mendekati layar. Sebelum mencetak semuanya dimuat dulu, supaya
 * PDF tidak berisi kotak kosong, dan setiap rangkaian langkah dibuka.
 */
const bukaLangkah = () => {
  const tertutup = [...document.querySelectorAll<HTMLDetailsElement>('details.rangkaian:not([open])')];
  for (const d of tertutup) d.open = true;
  addEventListener('afterprint', () => tertutup.forEach((d) => (d.open = false)), { once: true });
};
const muat = () =>
  [...document.querySelectorAll<HTMLImageElement>('img[loading=lazy]')].map((g) => {
    g.loading = 'eager';
    return g.decode().catch(() => undefined);
  });

addEventListener('beforeprint', () => {
  bukaLangkah();
  void muat();
});

export async function cetak() {
  const batas = new Promise((r) => setTimeout(r, 8000));
  await Promise.race([Promise.all(muat()), batas]);
  print();
}

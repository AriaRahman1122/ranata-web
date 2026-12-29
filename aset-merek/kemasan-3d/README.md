# Render kemasan Ranata Skincare

Model 3D kemasan yang digambar ulang dari gambar produk di Canva. Label, warna cincin tutup, dan
teksnya mengikuti kemasan di Canva. Klaim di luar kemasan (BPOM, Halal, "dermatologically tested")
sengaja tidak ikut.

Folder ini berdiri sendiri dan tidak ikut build situs.

1. `npm install` di folder ini, lalu `npm run mulai`.
2. Buka `http://127.0.0.1:4777/index.html?id=moisturizer&w=1600&h=2000&n=180` di Chrome.
   Beberapa produk sekaligus: pisahkan `id` dengan koma. `keluarga` adalah foto bersama, `latar` set tanpa produk.
3. Tunggu sekitar satu menit untuk kompilasi shader. PNG hasilnya muncul di `out/`.

Font Poppins dan Ovo berlisensi SIL Open Font License.

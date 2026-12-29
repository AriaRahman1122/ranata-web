# Ganti domain

Alamat situs hanya ditentukan oleh dua nilai: `SITE_URL` dan `BASE_PATH`. Tidak ada kode yang perlu diubah. Contoh di bawah memakai `ranata.site`.

## A. Domain sendiri di GitHub Pages

1. Di penyedia domain, buat catatan DNS:
   - `A` untuk `ranata.site` ke `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, dan `185.199.111.153`.
   - `CNAME` untuk `www` ke `<akun>.github.io`.
   Cocokkan dulu angkanya dengan [dokumen GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), karena bisa berubah.
2. Di repo: **Settings > Pages > Custom domain**, isi `ranata.site`, simpan. Setelah pemeriksaan DNS berhasil, centang **Enforce HTTPS**.
3. Di repo: **Settings > Secrets and variables > Actions > Variables**:
   - `SITE_URL` menjadi `https://ranata.site`
   - `BASE_PATH` menjadi `/`
4. Ubah alamat di Supabase, lihat bagian C.
5. Di tab **Actions**, jalankan workflow **Terbitkan** sekali.

## B. Pindah ke Cloudflare Pages

Repo boleh menjadi privat setelah pindah.

1. Di Cloudflare, buat proyek Pages kosong bernama `ranata`, dan sebuah API token dengan izin **Cloudflare Pages: Edit**.
2. Di repo, tambahkan secret `CLOUDFLARE_API_TOKEN` dan variabel `CLOUDFLARE_ACCOUNT_ID`.
3. Di `.github/workflows/terbitkan.yml`, ganti `actions/upload-pages-artifact` dengan `actions/upload-artifact` (nama `situs`, path `dist`), lalu ganti isi job `tayangkan` dengan:

   ```yaml
   permissions: {}
   steps:
     - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
       with:
         name: situs
         path: dist
     - run: npx wrangler@4 pages deploy dist --project-name=ranata --branch=main
       env:
         CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
         CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
   ```

   Hapus juga `pages: read` pada job `bangun` dan bagian `environment` pada job `tayangkan`.
4. Isi `SITE_URL` dan `BASE_PATH=/`, ubah alamat di Supabase (bagian C), lalu jalankan **Terbitkan**.
5. Setelah situs baru benar, matikan GitHub Pages di **Settings > Pages**.

Langkah Cloudflare ini belum pernah dijalankan, karena membutuhkan akun.

## C. Yang harus ikut diubah di Supabase

- **Authentication > URL Configuration**: `Site URL` dan `Redirect URLs` menjadi `https://ranata.site/admin/`.
- Secret Edge Function: `ALLOWED_ORIGINS=https://ranata.site` dan `ADMIN_URL=https://ranata.site/admin/`.

Kalau terlewat, tombol Terbitkan ditolak browser dan tautan undangan mengarah ke alamat lama.

## Memeriksa hasilnya

- Buka `/`, `/harga/`, dan `/admin/`.
- Terbitkan sekali dari admin sampai statusnya **Tayang**.
- Kirim alamat baru ke diri sendiri di WhatsApp dan pastikan gambar pratinjaunya muncul.

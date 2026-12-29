# ranata-web

Situs publik dan admin PT. Ranata Estetika Prima, Garut. Tayang di https://ranata.site lewat GitHub Pages.

| Bagian | Lokasi |
| --- | --- |
| Situs publik (Astro) | `apps/site` |
| Admin (React) | `apps/admin`, tayang di `/admin/` |
| Skema dan logika bersama | `packages/shared` |
| Isi yang sedang tayang | `data/snapshot.json` |
| Logo dan render kemasan | `aset-merek` |

Database, data lengkap, dan Edge Function ada di repo privat `ranata-backend`.

```bash
pnpm install
pnpm dev                        # situs
pnpm build && pnpm preview      # situs dan admin, seperti yang tayang
pnpm test && pnpm test:e2e
```

Setiap push ke `main` membangun, menguji, lalu menayangkan situs.

- [Panduan admin](docs/PANDUAN-ADMIN.md)
- [Ganti domain atau pindah server](docs/GANTI-DOMAIN.md)
- [Melaporkan celah keamanan](SECURITY.md)

## Lisensi

Hak cipta © 2026 Aria Rahman. Kode ini terbuka untuk dilihat, bukan untuk dipakai ulang tanpa izin. Nama, logo, dan data Ranata milik PT. Ranata Estetika Prima.

import { formatHarga, formatSatuan, jumlahkan } from '@ranata/shared/harga';
import { susunPesan, waUrl } from '@ranata/shared/tautan';
import { bahasa, t } from './bahasa';

interface Item {
  id: string;
  nama: string;
  unit: string | null;
  price: number;
  price_max: number | null;
  jumlah: number;
}
interface Simpanan {
  versi: string;
  items: Item[];
}
type Ringkas = Record<string, [nama: string, price: number, price_max: number | null, unit: string | null]>;

const KUNCI = 'ranata-pilihan';
const versi = document.body.dataset.versi ?? '';
const ambil = <T extends Element>(s: string, akar: ParentNode = document) => akar.querySelector<T>(s)!;

const bilah = ambil<HTMLElement>('#ringkasan');
const dialog = ambil<HTMLDialogElement>('#daftar-pilihan');
const templat = ambil<HTMLTemplateElement>('#templat-pilihan');

// Penyimpanan bisa diblokir (mode privat). Daftar tetap jalan selama halaman terbuka.
function baca(): Simpanan {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Simpanan | null;
    if (s && Array.isArray(s.items)) return s;
  } catch {
    /* isi rusak dianggap kosong */
  }
  return { versi, items: [] };
}
let items: Item[] = [];

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify({ versi, items } satisfies Simpanan));
  } catch {
    /* lihat catatan di baca() */
  }
}

function gambar() {
  const total = formatHarga(jumlahkan(items), bahasa);
  bilah.hidden = items.length === 0;
  document.body.classList.toggle('ada-pilihan', items.length > 0);
  ambil('[data-jumlah]', bilah).textContent = t(
    `${items.length} treatment dipilih`,
    `${items.length} ${items.length === 1 ? 'treatment' : 'treatments'} selected`,
  );
  ambil('[data-total]', bilah).textContent = total;
  ambil('[data-total-dialog]', dialog).textContent = total;
  ambil<HTMLAnchorElement>('[data-kirim]', dialog).href = waUrl(
    bilah.dataset.wa ?? '',
    susunPesan(bilah.dataset.templat ?? '{daftar}\n{total}', items, bahasa),
  );
  for (const el of document.querySelectorAll<HTMLInputElement>('[data-pilih]')) {
    el.checked = items.some((i) => i.id === el.dataset.pilih);
  }
  ambil('[data-isi]', dialog).replaceChildren(...items.map(barisDialog));
  if (items.length === 0 && dialog.open) dialog.close();
}

function ubah(baru: Item[]) {
  items = baru;
  simpan();
  gambar();
}

function barisDialog(item: Item) {
  const li = ambil<HTMLElement>('li', templat.content.cloneNode(true) as DocumentFragment);
  const satuan = formatSatuan(item.unit);
  ambil('.nama', li).textContent = item.nama;
  ambil('.harga', li).textContent = [formatHarga(item, bahasa), satuan].filter(Boolean).join(' ');
  // Jumlah hanya berarti untuk harga per satuan (cc, titik, benang).
  ambil<HTMLElement>('.jumlah', li).hidden = item.unit === null;
  ambil('[data-n]', li).textContent = String(item.jumlah);
  const tombol = (s: string, label: string, aksi: () => void) => {
    const b = ambil<HTMLButtonElement>(s, li);
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      aksi();
      // Barisnya digambar ulang, jadi fokus dikembalikan ke tombol yang sama.
      const li = ambil('[data-isi]', dialog).children[items.findIndex((i) => i.id === item.id)];
      (li?.querySelector<HTMLElement>(s) ?? ambil<HTMLElement>('[data-tutup]', dialog)).focus();
    });
  };
  const jumlah = (n: number) =>
    ubah(items.map((i) => (i.id === item.id ? { ...i, jumlah: Math.min(99, Math.max(1, n)) } : i)));
  tombol('[data-kurang]', t(`Kurangi jumlah ${item.nama}`, `Decrease quantity of ${item.nama}`), () =>
    jumlah(item.jumlah - 1),
  );
  tombol('[data-tambah]', t(`Tambah jumlah ${item.nama}`, `Increase quantity of ${item.nama}`), () =>
    jumlah(item.jumlah + 1),
  );
  tombol('[data-lepas]', t(`Hapus ${item.nama} dari pilihan`, `Remove ${item.nama} from the selection`), () =>
    ubah(items.filter((i) => i.id !== item.id)),
  );
  return li;
}

/** Pilihan dari kunjungan lama bisa memuat harga basi atau treatment yang sudah ditarik. */
async function segarkan(lama: Simpanan) {
  if (lama.items.length === 0 || lama.versi === versi) return ubah(lama.items);
  try {
    const r = (await (await fetch(document.body.dataset.ringkas ?? '')).json()) as Ringkas;
    ubah(
      lama.items.flatMap((i) => {
        const b = r[i.id];
        return b ? [{ ...i, nama: b[0], price: b[1], price_max: b[2], unit: b[3] }] : [];
      }),
    );
  } catch {
    // Lebih baik kosong daripada mengirim harga yang salah ke admin.
    ubah([]);
  }
}

document.addEventListener('change', (e) => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) || !el.dataset.pilih) return;
  const { pilih: id, nama = '', harga, hargaMax, unit } = el.dataset;
  ubah(
    el.checked
      ? [
          ...items,
          {
            id,
            nama,
            unit: unit ?? null,
            price: Number(harga),
            price_max: hargaMax ? Number(hargaMax) : null,
            jumlah: 1,
          },
        ]
      : items.filter((i) => i.id !== id),
  );
});
ambil('[data-buka]', bilah).addEventListener('click', () => dialog.showModal());
ambil('[data-tutup]', dialog).addEventListener('click', () => dialog.close());
ambil('[data-kosongkan]', dialog).addEventListener('click', () => ubah([]));
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
// Tab lain bisa mengubah daftar yang sama.
addEventListener('storage', (e) => {
  if (e.key === KUNCI) {
    items = baca().items;
    gambar();
  }
});

void segarkan(baca());

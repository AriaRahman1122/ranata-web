// Impor per berkas, supaya skema Zod tidak ikut ke peramban.
import { cocok, siapkanKueri, type Sinonim } from '@ranata/shared/pencarian';
import { waUrl } from '@ranata/shared/tautan';
import { t } from './bahasa';
import { cetak } from './cetak';

const form = document.querySelector<HTMLFormElement>('#saring')!;
const q = form.querySelector<HTMLInputElement>('#q')!;
const keluhan = form.querySelector<HTMLSelectElement>('#keluhan')!;
const area = form.querySelector<HTMLSelectElement>('#area')!;
const status = document.querySelector<HTMLElement>('#status')!;
const kosong = document.querySelector<HTMLElement>('#kosong')!;
const tanya = kosong.querySelector<HTMLAnchorElement>('[data-tanya]');
const sinonim = JSON.parse(document.querySelector('#sinonim')!.textContent ?? '[]') as Sinonim;
const navigasi = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>('.daftar-isi a')].map((a) => [a.hash.slice(1), a]),
);
const kategori = [...document.querySelectorAll<HTMLElement>('[data-kategori]')].map((el) => ({
  el,
  nav: navigasi.get(el.id),
  blok: [...el.querySelectorAll<HTMLElement>('[data-blok]')].map((b) => ({
    el: b,
    baris: [...b.querySelectorAll<HTMLElement>('[data-baris]')].map((r) => ({
      el: r,
      cari: r.dataset.cari ?? '',
      area: (r.dataset.area ?? '').split(' '),
      keluhan: (r.dataset.keluhan ?? '').split(' '),
    })),
  })),
}));

function saring() {
  const kueri = siapkanKueri(q.value, sinonim);
  let jumlah = 0;
  for (const k of kategori) {
    let adaKategori = false;
    for (const b of k.blok) {
      let ada = false;
      for (const r of b.baris) {
        const tampil =
          (!area.value || r.area.includes(area.value)) &&
          (!keluhan.value || r.keluhan.includes(keluhan.value)) &&
          cocok(kueri, r.cari);
        r.el.hidden = !tampil;
        if (tampil) jumlah++;
        ada ||= tampil;
      }
      b.el.hidden = !ada;
      adaKategori ||= ada;
    }
    k.el.hidden = !adaKategori;
    if (k.nav?.parentElement) k.nav.parentElement.hidden = !adaKategori;
  }
  const aktif = Boolean(q.value.trim() || area.value || keluhan.value);
  status.textContent =
    aktif && jumlah > 0
      ? t(`${jumlah} harga cocok.`, `${jumlah} matching ${jumlah === 1 ? 'price' : 'prices'}.`)
      : '';
  kosong.hidden = jumlah > 0;
  if (tanya && jumlah === 0) {
    const cari = q.value.trim() || keluhan.selectedOptions[0]?.text;
    tanya.href = waUrl(
      tanya.dataset.tanya ?? '',
      t(
        `Halo Admin Ranata, apakah ada treatment untuk "${cari}"?`,
        `Hello Ranata admin, do you have a treatment for "${cari}"?`,
      ),
    );
  }
  const url = new URL(location.href);
  for (const el of [q, area, keluhan]) {
    if (el.value.trim()) url.searchParams.set(el.name, el.value.trim());
    else url.searchParams.delete(el.name);
  }
  history.replaceState(null, '', url);
}

/** Hasil saringan bisa jauh di atas posisi gulir sekarang. */
function keAtas() {
  const alat = document.querySelector<HTMLElement>('#alat')!;
  // offsetTop unsur sticky ikut bergerak, jadi letak aslinya diukur dari unsur di atasnya.
  const atas = alat.previousElementSibling?.getBoundingClientRect().bottom ?? 0;
  const batas = scrollY + atas - parseFloat(getComputedStyle(alat).top);
  if (scrollY > batas) scrollTo({ top: batas });
}

const awal = new URLSearchParams(location.search);
q.value = awal.get('q') ?? '';
area.value = awal.get('area') ?? '';
keluhan.value = awal.get('keluhan') ?? '';
if (area.selectedIndex < 0) area.value = '';
if (keluhan.selectedIndex < 0) keluhan.value = '';
if (q.value || area.value || keluhan.value) saring();

form.addEventListener('input', () => {
  saring();
  keAtas();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  q.blur();
});
kosong.querySelector('[data-atur-ulang]')?.addEventListener('click', () => {
  form.reset();
  q.value = '';
  saring();
  q.focus();
});
document.querySelector('[data-cetak]')?.addEventListener('click', () => void cetak());

// Tinggi bilah alat berubah menurut lebar layar; navigasi dan jangkar mengikutinya.
const alat = document.querySelector<HTMLElement>('#alat')!;
const nav = document.querySelector<HTMLElement>('.daftar-isi')!;
const ukur = () => {
  const tinggi = parseFloat(getComputedStyle(alat).top) + alat.offsetHeight;
  const navDiAtas = matchMedia('(max-width: 1099px)').matches;
  const akar = document.documentElement.style;
  akar.setProperty('--tinggi-alat', `${tinggi}px`);
  akar.setProperty('--gulir-atas', `${tinggi + (navDiAtas ? nav.offsetHeight : 0) + 20}px`);
};
new ResizeObserver(ukur).observe(alat);

// Pita kiri dan navigasi menunjukkan kategori yang sedang dibaca.
const pita = document.querySelector<HTMLElement>('[data-pita]');
const teksPita = pita?.textContent ?? '';
let kini: HTMLElement | undefined;
function tandai(el: HTMLElement | undefined) {
  if (el === kini) return;
  if (kini) navigasi.get(kini.id)?.removeAttribute('aria-current');
  kini = el;
  if (pita) pita.textContent = el?.dataset.kategori ?? teksPita;
  const a = el && navigasi.get(el.id);
  if (!a) return;
  a.setAttribute('aria-current', 'location');
  // scrollIntoView ikut menggulir halaman, jadi hanya wadah navigasinya yang digeser.
  const mendatar = a.closest('ul')!;
  mendatar.scrollTo({ left: a.offsetLeft - mendatar.clientWidth / 2 + a.offsetWidth / 2 });
  const atas = a.offsetTop - nav.clientHeight / 2;
  if (nav.scrollHeight > nav.clientHeight) nav.scrollTo({ top: atas });
}
let menunggu = false;
addEventListener(
  'scroll',
  () => {
    if (menunggu) return;
    menunggu = true;
    requestAnimationFrame(() => {
      menunggu = false;
      const garis = innerHeight * 0.35;
      tandai(kategori.findLast((k) => !k.el.hidden && k.el.getBoundingClientRect().top <= garis)?.el);
    });
  },
  { passive: true },
);

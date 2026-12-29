import { formatHarga, formatRupiah } from './harga';
import type { PublicContent } from './skema';

export interface Perbedaan {
  kunci: string;
  jenis: 'baru' | 'hilang' | 'berubah';
  bagian: string;
  nama: string;
  rincian: { label: string; lama: string; baru: string }[];
}

interface Entri {
  bagian: string;
  nama: string;
  nilai: Record<string, string>;
}

const teks = (v: unknown): string => {
  if (v === null || v === undefined || v === '') return '(kosong)';
  if (typeof v === 'boolean') return v ? 'Ya' : 'Tidak';
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return v.join(', ') || '(kosong)';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
};
const semua = (peta: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(peta).map(([k, v]) => [k, teks(v)]));

function ratakan(k: PublicContent): Map<string, Entri> {
  const m = new Map<string, Entri>();
  k.categories.forEach((c, urut) => {
    m.set(`kategori:${c.slug}`, {
      bagian: 'Kategori',
      nama: c.name,
      nilai: semua({
        Nama: c.name,
        Deskripsi: c.description,
        'Deskripsi (Inggris)': c.description_en,
        Catatan: c.note,
        'Catatan (Inggris)': c.note_en,
        Foto: c.image_path,
        Urutan: urut + 1,
      }),
    });
    c.steps.forEach((l, n) =>
      m.set(`langkah:${c.slug}:${l.group}:${l.name}`, {
        bagian: `Langkah ${c.name}`,
        nama: l.name,
        nilai: semua({
          Rangkaian: l.group,
          Nama: l.name,
          Penjelasan: l.detail,
          'Penjelasan (Inggris)': l.detail_en,
          Foto: l.image_path,
          Urutan: n + 1,
        }),
      }),
    );
    c.treatments.forEach((t, urutT) =>
      t.variants.forEach((v, urutV) =>
        m.set(`harga:${v.id}`, {
          bagian: c.name,
          nama: v.label ? `${t.name}, ${v.label}` : t.name,
          nilai: semua({
            Kategori: c.name,
            Nama: v.label ? `${t.name}, ${v.label}` : t.name,
            Harga: formatHarga(v),
            'Harga normal': v.normal_price === null ? null : formatRupiah(v.normal_price),
            Satuan: v.unit,
            Isi: v.includes,
            Area: v.areas,
            Keluhan: v.concerns,
            Catatan: v.note,
            'Catatan (Inggris)': v.note_en,
            Deskripsi: t.description,
            'Deskripsi (Inggris)': t.description_en,
            Urutan: `${urutT + 1}.${urutV + 1}`,
          }),
        }),
      ),
    );
    c.packages.forEach((p, urutP) =>
      m.set(`harga:${p.id}`, {
        bagian: c.name,
        nama: p.name,
        nilai: semua({
          Kategori: c.name,
          Nama: p.name,
          Harga: formatHarga(p),
          'Harga normal': p.normal_price === null ? null : formatRupiah(p.normal_price),
          Isi: p.items,
          Area: p.areas,
          Keluhan: p.concerns,
          Catatan: p.note,
          'Catatan (Inggris)': p.note_en,
          Urutan: urutP + 1,
        }),
      }),
    );
  });
  k.products.forEach((p, i) =>
    m.set(`produk:${p.slug}`, {
      bagian: 'Produk',
      nama: p.name,
      nilai: semua({
        Nama: p.name,
        Kelompok: p.group,
        Deskripsi: p.description,
        'Deskripsi (Inggris)': p.description_en,
        Ukuran: p.size_label,
        'Tautan Shopee': p.shopee_url,
        Foto: p.image_path,
        'Keterangan foto': p.image_alt,
        Urutan: i + 1,
      }),
    }),
  );
  k.links.forEach((l, i) =>
    m.set(`tautan:${l.key}`, {
      bagian: 'Tautan & kontak',
      nama: l.label,
      nilai: semua({
        Nama: l.label,
        'Nama (Inggris)': l.label_en,
        Keterangan: l.description,
        'Keterangan (Inggris)': l.description_en,
        Tujuan: l.value,
        Urutan: i + 1,
      }),
    }),
  );
  k.branches.forEach((b, i) =>
    m.set(`lokasi:${i}`, {
      bagian: 'Lokasi',
      nama: b.name,
      nilai: semua({
        Nama: b.name,
        'Nama di Maps': b.maps_name,
        Alamat: `${b.address}, ${b.city}, ${b.province}`,
        Koordinat: `${b.latitude}, ${b.longitude}`,
        'Cara datang': b.directions,
        'Cara datang (Inggris)': b.directions_en,
        'Jam buka': b.opening_hours.map((j) =>
          j.buka && j.tutup ? `${j.hari} ${j.buka}-${j.tutup}` : `${j.hari} tutup`,
        ),
      }),
    }),
  );
  k.team.forEach((t, i) =>
    m.set(`tim:${t.name}`, {
      bagian: 'Tim',
      nama: t.name,
      nilai: semua({
        Jabatan: t.position,
        'Jabatan (Inggris)': t.position_en,
        'Nomor izin': t.license_number,
        Bio: t.bio,
        'Bio (Inggris)': t.bio_en,
        Foto: t.image_path,
        Urutan: i + 1,
      }),
    }),
  );
  k.gallery.forEach((g, i) =>
    m.set(`galeri:${g.image_path}`, {
      bagian: 'Galeri',
      nama: g.image_alt,
      nilai: semua({
        'Keterangan foto': g.image_alt,
        'Keterangan foto (Inggris)': g.image_alt_en,
        Teks: g.caption,
        'Teks (Inggris)': g.caption_en,
        Urutan: i + 1,
      }),
    }),
  );
  k.faqs.forEach((f, i) =>
    m.set(`faq:${f.question}`, {
      bagian: 'FAQ',
      nama: f.question,
      nilai: semua({
        'Pertanyaan (Inggris)': f.question_en,
        Jawaban: f.answer,
        'Jawaban (Inggris)': f.answer_en,
        Urutan: i + 1,
      }),
    }),
  );
  const {
    company,
    seo,
    announcement,
    show_normal_price,
    whatsapp_template,
    whatsapp_template_en,
    search_synonyms,
  } = k.settings;
  m.set('pengaturan', {
    bagian: 'Pengaturan',
    nama: 'Pengaturan situs',
    nilai: semua({
      'Nama perusahaan': company.legal_name,
      Slogan: company.tagline,
      'Slogan (Inggris)': company.tagline_en,
      'Tentang perusahaan': company.about,
      'Tentang perusahaan (Inggris)': company.about_en,
      Sejarah: company.history,
      'Sejarah (Inggris)': company.history_en,
      Visi: company.vision,
      'Visi (Inggris)': company.vision_en,
      Misi: company.mission,
      'Misi (Inggris)': company.mission_en,
      'Izin klinik': company.license_number,
      'Judul SEO': seo.title,
      'Judul SEO (Inggris)': seo.title_en,
      'Deskripsi SEO': seo.description,
      'Deskripsi SEO (Inggris)': seo.description_en,
      Pengumuman: announcement?.teks,
      'Pengumuman (Inggris)': announcement?.teks_en,
      'Tampilkan harga normal': show_normal_price,
      'Templat WhatsApp': whatsapp_template,
      'Templat WhatsApp (Inggris)': whatsapp_template_en,
      'Sinonim pencarian': search_synonyms.map((s) => `${s.kata} = ${s.sinonim.join(' / ')}`),
    }),
  });
  return m;
}

/** Membandingkan yang sedang tayang dengan draf. Dipakai untuk pratinjau dan jumlah draf. */
export function bandingkan(tayang: PublicContent | null, draf: PublicContent): Perbedaan[] {
  const lama = tayang ? ratakan(tayang) : new Map<string, Entri>();
  const baru = ratakan(draf);
  const hasil: Perbedaan[] = [];
  for (const [kunci, b] of baru) {
    const l = lama.get(kunci);
    const rincian = Object.entries(b.nilai)
      .filter(([label, v]) => l && l.nilai[label] !== v)
      .map(([label, v]) => ({ label, lama: l?.nilai[label] ?? '(kosong)', baru: v }));
    if (!l) hasil.push({ kunci, jenis: 'baru', bagian: b.bagian, nama: b.nama, rincian: [] });
    else if (rincian.length > 0) {
      // Menyisipkan satu baris menggeser urutan semua baris di bawahnya; itu bukan perubahan mereka.
      if (rincian.every((r) => r.label === 'Urutan') && lama.size !== baru.size) continue;
      hasil.push({ kunci, jenis: 'berubah', bagian: b.bagian, nama: b.nama, rincian });
    }
  }
  for (const [kunci, l] of lama) {
    if (!baru.has(kunci)) {
      hasil.push({ kunci, jenis: 'hilang', bagian: l.bagian, nama: l.nama, rincian: [] });
    }
  }
  return hasil;
}

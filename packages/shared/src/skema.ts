import { z } from 'zod';
import { AREA_KEYS, CONCERN_KEYS, PRODUCT_GROUP_KEYS } from './taksonomi';

/** String kosong dari form disimpan sebagai null, sesuai kolom nullable di database. */
const opsional = (max: number, pesan = `Maksimal ${max} karakter.`) =>
  z
    .string()
    .trim()
    .max(max, pesan)
    .nullish()
    .transform((v) => (v ? v : null));

const nama = (max = 120) =>
  z.string().trim().min(2, 'Isi minimal 2 karakter.').max(max, `Maksimal ${max} karakter.`);

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Pakai huruf kecil, angka, dan tanda hubung. Contoh: pico-laser.');

export const imagePathSchema = z
  .string()
  .regex(/^(bawaan|produk|galeri|tim|situs)\/[a-z0-9][a-z0-9-]*\.(webp|avif|jpg|png)$/);

const rupiah = z
  .int('Isi angka bulat tanpa koma.')
  .min(0, 'Harga tidak boleh negatif.')
  .max(2_000_000_000, 'Harga terlalu besar.');

const uuid = z.string().min(1, 'Pilih salah satu.');

const harga = {
  price: rupiah,
  price_max: rupiah.nullable(),
  normal_price: rupiah.nullable(),
};

const rentangValid = (v: { price: number; price_max: number | null }) =>
  v.price_max === null || v.price_max >= v.price;
const pesanRentang = {
  path: ['price_max'],
  message: 'Harga tertinggi harus sama dengan atau di atas harga terendah.',
};

export const areasSchema = z.array(z.enum(AREA_KEYS));
export const concernsSchema = z.array(z.enum(CONCERN_KEYS));

// ---------------------------------------------------------------- Masukan admin

export const categoryInput = z.object({
  name: nama(80),
  slug: slugSchema,
  kind: z.enum(['treatment', 'package']),
  description: opsional(600),
  description_en: opsional(600),
  note: opsional(300),
  note_en: opsional(300),
  image_path: imagePathSchema.nullable(),
  internal_note: opsional(1000),
  is_published: z.boolean(),
});

export const treatmentInput = z.object({
  category_id: uuid,
  name: nama(),
  description: opsional(600),
  description_en: opsional(600),
  is_published: z.boolean(),
});

export const variantInput = z
  .object({
    ...harga,
    label: opsional(80),
    unit: opsional(30),
    includes: z.array(z.string().trim().min(1)),
    areas: areasSchema,
    concerns: concernsSchema,
    note: opsional(300),
    note_en: opsional(300),
    needs_review: opsional(500),
    is_published: z.boolean(),
  })
  .refine(rentangValid, pesanRentang);

export const packageInput = z
  .object({
    ...harga,
    category_id: uuid,
    name: nama(),
    items: z.array(z.string().trim().min(1)).min(1, 'Isi paket minimal satu baris.'),
    areas: areasSchema,
    concerns: concernsSchema,
    note: opsional(300),
    note_en: opsional(300),
    needs_review: opsional(500),
    is_published: z.boolean(),
  })
  .refine(rentangValid, pesanRentang);

export const productInput = z.object({
  name: nama(),
  slug: slugSchema,
  product_group: z.enum(PRODUCT_GROUP_KEYS),
  description: opsional(600),
  description_en: opsional(600),
  size_label: opsional(30),
  shopee_url: z
    .string()
    .trim()
    .regex(
      /^https:\/\/([a-z0-9-]+\.)*(shopee\.co\.id|shp\.ee)\//,
      'Tempel tautan Shopee lengkap, diawali https://.',
    )
    .nullable()
    .or(z.literal('').transform(() => null)),
  image_path: imagePathSchema.nullable(),
  image_alt: opsional(200),
  is_published: z.boolean(),
});

export const LINK_KINDS = {
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  shopee: 'Shopee',
  form: 'Formulir',
  lainnya: 'Lainnya',
} as const;
export type LinkKind = keyof typeof LINK_KINDS;

export const linkInput = z
  .object({
    key: slugSchema,
    kind: z.enum(Object.keys(LINK_KINDS) as [LinkKind, ...LinkKind[]]),
    label: nama(80),
    label_en: opsional(80),
    description: opsional(160),
    description_en: opsional(160),
    value: z.string().trim(),
    is_published: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.kind === 'whatsapp' && !/^62\d{8,13}$/.test(v.value)) {
      ctx.addIssue({
        code: 'custom',
        path: ['value'],
        message: 'Tulis nomor diawali 62 tanpa spasi atau tanda +. Contoh: 6281223556398.',
      });
    }
    if (v.kind !== 'whatsapp' && !/^https:\/\/\S+$/.test(v.value)) {
      ctx.addIssue({
        code: 'custom',
        path: ['value'],
        message: 'Tempel tautan lengkap yang diawali https://.',
      });
    }
  });

const jam = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Tulis jam seperti 09:00.');
export const openingHoursSchema = z.array(
  z.object({ hari: z.string().min(1), buka: jam.nullable(), tutup: jam.nullable() }),
);

export const branchInput = z.object({
  name: nama(),
  maps_name: opsional(160),
  address: nama(200),
  city: nama(80),
  province: nama(80),
  latitude: z.number('Isi angka.').min(-90).max(90),
  longitude: z.number('Isi angka.').min(-180).max(180),
  directions: opsional(600),
  directions_en: opsional(600),
  opening_hours: openingHoursSchema,
  is_published: z.boolean(),
});

export const teamInput = z.object({
  name: nama(),
  position: nama(),
  position_en: opsional(120),
  license_number: opsional(80),
  bio: opsional(600),
  bio_en: opsional(600),
  image_path: imagePathSchema.nullable(),
  is_published: z.boolean(),
});

export const galleryInput = z.object({
  image_path: imagePathSchema.nullable().refine((v) => v !== null, 'Unggah fotonya dulu.'),
  image_alt: z.string().trim().min(3, 'Jelaskan isi foto, minimal 3 karakter.').max(200),
  image_alt_en: opsional(200),
  caption: opsional(160),
  caption_en: opsional(160),
  is_published: z.boolean(),
});

export const stepInput = z.object({
  category_id: uuid,
  group_name: nama(80),
  name: nama(80),
  detail: opsional(200),
  detail_en: opsional(200),
  image_path: imagePathSchema.nullable(),
  is_published: z.boolean(),
});

export const faqInput = z.object({
  question: z.string().trim().min(5, 'Pertanyaan terlalu pendek.').max(200),
  question_en: opsional(200),
  answer: z.string().trim().min(5, 'Jawaban terlalu pendek.').max(1200),
  answer_en: opsional(1200),
  is_published: z.boolean(),
});

// ---------------------------------------------------------------- Pengaturan

export const companySchema = z.object({
  legal_name: nama(),
  tagline: nama(160),
  tagline_en: opsional(160),
  about: opsional(2000),
  about_en: opsional(2000),
  history: opsional(3000),
  history_en: opsional(3000),
  vision: opsional(1000),
  vision_en: opsional(1000),
  mission: opsional(2000),
  mission_en: opsional(2000),
  license_number: opsional(160),
});

export const seoSchema = z.object({
  title: nama(70),
  title_en: opsional(70),
  description: z.string().trim().min(50, 'Tulis minimal 50 karakter.').max(170),
  description_en: opsional(170),
});

export const announcementSchema = z
  .object({ aktif: z.boolean(), teks: z.string().trim().max(200), teks_en: opsional(200) })
  .refine((v) => !v.aktif || v.teks.length >= 3, {
    path: ['teks'],
    message: 'Isi teksnya dulu sebelum pengumuman dinyalakan.',
  });

export const whatsappTemplateSchema = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v.includes('{daftar}'), 'Templat harus memuat {daftar}.')
  .refine((v) => v.includes('{total}'), 'Templat harus memuat {total}.');

export const synonymsSchema = z.array(
  z.object({ kata: z.string().trim().min(2), sinonim: z.array(z.string().trim().min(2)).min(1) }),
);

export const settingsSchemas = {
  company: companySchema,
  seo: seoSchema,
  announcement: announcementSchema,
  show_normal_price: z.boolean(),
  whatsapp_template: whatsappTemplateSchema,
  whatsapp_template_en: whatsappTemplateSchema,
  search_synonyms: synonymsSchema,
} as const;
export type SettingKey = keyof typeof settingsSchemas;

// ---------------------------------------------------------------- Isi publik (hasil terbit)

/**
 * Bentuk keluaran `private.build_public_content()`. Memakai strictObject supaya kolom
 * internal yang tidak sengaja ikut (mis. needs_review) menggagalkan build, bukan tayang.
 */
export const publicVariantSchema = z.strictObject({
  ...harga,
  id: z.string(),
  label: z.string().nullable(),
  unit: z.string().nullable(),
  includes: z.array(z.string()),
  areas: areasSchema,
  concerns: concernsSchema,
  note: z.string().nullable(),
  note_en: z.string().nullable(),
});

export const publicTreatmentSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  description_en: z.string().nullable(),
  variants: z.array(publicVariantSchema).min(1),
});

export const publicPackageSchema = z.strictObject({
  ...harga,
  id: z.string(),
  name: z.string(),
  areas: areasSchema,
  concerns: concernsSchema,
  note: z.string().nullable(),
  note_en: z.string().nullable(),
  items: z.array(z.string()),
});

export const publicStepSchema = z.strictObject({
  group: z.string(),
  name: z.string(),
  detail: z.string().nullable(),
  detail_en: z.string().nullable(),
  image_path: imagePathSchema.nullable(),
});

export const publicCategorySchema = z.strictObject({
  slug: slugSchema,
  name: z.string(),
  kind: z.enum(['treatment', 'package']),
  description: z.string().nullable(),
  description_en: z.string().nullable(),
  note: z.string().nullable(),
  note_en: z.string().nullable(),
  image_path: imagePathSchema.nullable(),
  steps: z.array(publicStepSchema),
  treatments: z.array(publicTreatmentSchema),
  packages: z.array(publicPackageSchema),
});

export const publicProductSchema = z.strictObject({
  slug: slugSchema,
  name: z.string(),
  group: z.enum(PRODUCT_GROUP_KEYS),
  description: z.string().nullable(),
  description_en: z.string().nullable(),
  size_label: z.string().nullable(),
  shopee_url: z.string().nullable(),
  image_path: imagePathSchema.nullable(),
  image_alt: z.string().nullable(),
});

export const publicLinkSchema = z.strictObject({
  key: slugSchema,
  kind: z.enum(Object.keys(LINK_KINDS) as [LinkKind, ...LinkKind[]]),
  label: z.string(),
  label_en: z.string().nullable(),
  description: z.string().nullable(),
  description_en: z.string().nullable(),
  value: z.string(),
});

export const publicBranchSchema = z.strictObject({
  name: z.string(),
  maps_name: z.string().nullable(),
  address: z.string(),
  city: z.string(),
  province: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  directions: z.string().nullable(),
  directions_en: z.string().nullable(),
  opening_hours: openingHoursSchema,
});

export const publicContentSchema = z.strictObject({
  version: z.literal(1),
  prices_updated_at: z.string(),
  settings: z.strictObject({
    company: companySchema,
    seo: seoSchema,
    announcement: z
      .object({ aktif: z.literal(true), teks: z.string(), teks_en: z.string().nullish() })
      .nullable(),
    show_normal_price: z.boolean(),
    whatsapp_template: whatsappTemplateSchema,
    whatsapp_template_en: whatsappTemplateSchema,
    search_synonyms: synonymsSchema,
  }),
  categories: z.array(publicCategorySchema),
  products: z.array(publicProductSchema),
  links: z.array(publicLinkSchema),
  branches: z.array(publicBranchSchema).min(1),
  team: z.array(
    z.strictObject({
      name: z.string(),
      position: z.string(),
      position_en: z.string().nullable(),
      license_number: z.string().nullable(),
      bio: z.string().nullable(),
      bio_en: z.string().nullable(),
      image_path: imagePathSchema.nullable(),
    }),
  ),
  gallery: z.array(
    z.strictObject({
      image_path: imagePathSchema,
      image_alt: z.string(),
      image_alt_en: z.string().nullable(),
      caption: z.string().nullable(),
      caption_en: z.string().nullable(),
    }),
  ),
  faqs: z.array(
    z.strictObject({
      question: z.string(),
      question_en: z.string().nullable(),
      answer: z.string(),
      answer_en: z.string().nullable(),
    }),
  ),
});

export type PublicContent = z.infer<typeof publicContentSchema>;
export type PublicCategory = z.infer<typeof publicCategorySchema>;
export type PublicTreatment = z.infer<typeof publicTreatmentSchema>;
export type PublicVariant = z.infer<typeof publicVariantSchema>;
export type PublicPackage = z.infer<typeof publicPackageSchema>;
export type PublicProduct = z.infer<typeof publicProductSchema>;
export type PublicLink = z.infer<typeof publicLinkSchema>;
export type PublicBranch = z.infer<typeof publicBranchSchema>;

// ---------------------------------------------------------------- Berkas seed

export const seedFileSchema = z.object({
  summary: z.object({
    categories: z.int(),
    items: z.int(),
    published_categories: z.int(),
    published_items: z.int(),
    needs_review: z.int(),
  }),
  categories: z.array(
    z.object({
      slug: slugSchema,
      name: z.string(),
      is_published: z.boolean(),
      note: z.string().nullable(),
      sort_order: z.int(),
      items: z.array(
        z.object({
          ...harga,
          name: z.string(),
          variant: z.string().nullable(),
          unit: z.string().nullable(),
          includes: z.array(z.string()),
          note: z.string().nullable(),
          needs_review: z.string().nullable(),
          sort_order: z.int(),
        }),
      ),
    }),
  ),
});
export type SeedFile = z.infer<typeof seedFileSchema>;

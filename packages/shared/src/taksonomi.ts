/** Daftar area dan keluhan. Kuncinya dijaga constraint di database, labelnya dipakai situs dan admin. */
export const AREAS = {
  wajah: 'Wajah',
  mata: 'Mata',
  bibir: 'Bibir',
  hidung: 'Hidung',
  rahang: 'Dagu & rahang',
  leher: 'Leher',
  ketiak: 'Ketiak',
  tangan: 'Tangan & lengan',
  punggung: 'Punggung',
  perut: 'Perut',
  kaki: 'Kaki & paha',
  bokong: 'Bokong',
  intim: 'Area intim',
  rambut: 'Rambut',
} as const;

export const CONCERNS = {
  jerawat: 'Jerawat',
  flek: 'Flek',
  'bekas-luka': 'Bekas luka',
  bulu: 'Bulu',
  kusam: 'Kulit kusam',
  kerutan: 'Kerutan',
  'bentuk-wajah': 'Bentuk wajah',
  lemak: 'Lemak',
  tato: 'Tato',
  'stretch-mark': 'Stretch mark',
} as const;

export const PRODUCT_GROUPS = {
  harian: 'Perawatan harian',
  brightening: 'Brightening',
  acne: 'Acne',
} as const;

/** Padanan Inggris. Record memaksa setiap area dan keluhan baru ikut diterjemahkan. */
export const AREAS_EN: Record<keyof typeof AREAS, string> = {
  wajah: 'Face',
  mata: 'Eyes',
  bibir: 'Lips',
  hidung: 'Nose',
  rahang: 'Chin & jaw',
  leher: 'Neck',
  ketiak: 'Underarms',
  tangan: 'Hands & arms',
  punggung: 'Back',
  perut: 'Abdomen',
  kaki: 'Legs & thighs',
  bokong: 'Buttocks',
  intim: 'Intimate area',
  rambut: 'Hair',
};

export const CONCERNS_EN: Record<keyof typeof CONCERNS, string> = {
  jerawat: 'Acne',
  flek: 'Dark spots',
  'bekas-luka': 'Scars',
  bulu: 'Unwanted hair',
  kusam: 'Dull skin',
  kerutan: 'Wrinkles',
  'bentuk-wajah': 'Face shape',
  lemak: 'Fat',
  tato: 'Tattoos',
  'stretch-mark': 'Stretch marks',
};

export const PRODUCT_GROUPS_EN: Record<keyof typeof PRODUCT_GROUPS, string> = {
  harian: 'Daily care',
  brightening: 'Brightening',
  acne: 'Acne',
};

export type Area = keyof typeof AREAS;
export type Concern = keyof typeof CONCERNS;
export type ProductGroup = keyof typeof PRODUCT_GROUPS;

const keys = <T extends string>(o: Record<T, string>) => Object.keys(o) as [T, ...T[]];

export const AREA_KEYS = keys(AREAS);
export const CONCERN_KEYS = keys(CONCERNS);
export const PRODUCT_GROUP_KEYS = keys(PRODUCT_GROUPS);

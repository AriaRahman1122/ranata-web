import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { publicContentSchema, type PublicContent } from '@ranata/shared';

export const BERKAS_SNAPSHOT = 'data/snapshot.json';

export function simpanSnapshot(mentah: unknown): PublicContent {
  const isi = publicContentSchema.parse(mentah);
  writeFileSync(BERKAS_SNAPSHOT, `${JSON.stringify(isi, null, 1)}\n`);
  return isi;
}

export const bacaSnapshot = (): PublicContent | null =>
  existsSync(BERKAS_SNAPSHOT)
    ? publicContentSchema.parse(JSON.parse(readFileSync(BERKAS_SNAPSHOT, 'utf8')))
    : null;

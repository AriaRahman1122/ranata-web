import { useId } from 'react';
import type { FieldError, FieldErrorsImpl, Merge } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useTabel } from '@/lib/data';
import { InputGambar } from './InputGambar';
import { InputJam, type Jam } from './InputJam';
import { InputRupiah } from './InputRupiah';
import type { Kolom } from './kolom';

export type GalatIsian = FieldError | Merge<FieldError, FieldErrorsImpl> | undefined;
interface Props {
  kolom: Kolom;
  nilai: unknown;
  ubah: (v: unknown) => void;
  galat?: GalatIsian;
}

const daftarTeks = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const teks = (v: unknown) => (typeof v === 'string' ? v : '');

function PilihKategori({
  aria,
  nilai,
  ubah,
}: {
  aria: { id: string };
  nilai: string;
  ubah: (v: unknown) => void;
}) {
  const { data = [] } = useTabel('categories');
  return (
    <Select value={nilai} onValueChange={ubah}>
      <SelectTrigger {...aria} className="w-full">
        <SelectValue placeholder="Pilih" />
      </SelectTrigger>
      <SelectContent>
        {data.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Isian({ kolom: k, nilai, ubah, galat }: Props) {
  const id = useId();
  const idKet = `${id}-ket`;
  const aria = {
    id,
    'aria-invalid': galat ? true : undefined,
    'aria-describedby': galat || k.bantuan ? idKet : undefined,
  };
  const pesan = typeof galat?.message === 'string' ? galat.message : galat ? 'Isian ini belum benar.' : null;
  const kaki = (pesan ?? k.bantuan) && (
    <p
      id={idKet}
      role={pesan ? 'alert' : undefined}
      className={pesan ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
    >
      {pesan ?? k.bantuan}
    </p>
  );

  if (k.jenis === 'terbit') {
    return (
      <div className="flex items-start gap-3">
        <Switch {...aria} checked={nilai === true} onCheckedChange={ubah} className="-mt-0.5" />
        <div>
          <Label htmlFor={id}>{k.label}</Label>
          {kaki}
        </div>
      </div>
    );
  }
  if (k.jenis === 'banyak') {
    const terpilih = daftarTeks(nilai);
    return (
      <fieldset aria-describedby={aria['aria-describedby']}>
        <legend className="mb-2 text-sm font-medium">{k.label}</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {Object.entries(k.opsi).map(([v, label]) => (
            <Label key={v} className="min-h-9 font-normal">
              <Checkbox
                checked={terpilih.includes(v)}
                onCheckedChange={(b) => ubah(b === true ? [...terpilih, v] : terpilih.filter((x) => x !== v))}
              />
              {label}
            </Label>
          ))}
        </div>
        {kaki}
      </fieldset>
    );
  }
  if (k.jenis === 'jam') {
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{k.label}</legend>
        <InputJam nilai={Array.isArray(nilai) ? (nilai as Jam[]) : []} ubah={ubah} />
        {kaki}
      </fieldset>
    );
  }
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{k.label}</Label>
      {(k.jenis === 'teks' || k.jenis === 'slug') && (
        <Input {...aria} value={teks(nilai)} onChange={(e) => ubah(e.target.value)} />
      )}
      {k.jenis === 'angka' && (
        <Input
          {...aria}
          type="number"
          step="any"
          value={typeof nilai === 'number' && !Number.isNaN(nilai) ? nilai : ''}
          onChange={(e) => ubah(e.target.valueAsNumber)}
        />
      )}
      {k.jenis === 'rupiah' && (
        <InputRupiah
          {...aria}
          nilai={typeof nilai === 'number' ? nilai : null}
          ubah={ubah}
          className="max-w-56"
        />
      )}
      {k.jenis === 'paragraf' && (
        <Textarea {...aria} rows={4} value={teks(nilai)} onChange={(e) => ubah(e.target.value)} />
      )}
      {k.jenis === 'baris' && (
        <Textarea
          {...aria}
          rows={Math.max(3, daftarTeks(nilai).length + 1)}
          placeholder={k.contoh}
          value={daftarTeks(nilai).join('\n')}
          onChange={(e) => ubah(e.target.value.split('\n'))}
        />
      )}
      {k.jenis === 'pilih' && (
        <Select value={teks(nilai)} onValueChange={ubah}>
          <SelectTrigger {...aria} className="w-full">
            <SelectValue placeholder="Pilih" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(k.opsi).map(([v, label]) => (
              <SelectItem key={v} value={v}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {k.jenis === 'kategori' && <PilihKategori aria={aria} nilai={teks(nilai)} ubah={ubah} />}
      {k.jenis === 'gambar' && (
        <InputGambar id={id} folder={k.folder} path={typeof nilai === 'string' ? nilai : null} ubah={ubah} />
      )}
      {kaki}
    </div>
  );
}

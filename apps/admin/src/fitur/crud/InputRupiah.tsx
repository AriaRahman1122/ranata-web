import { useState, type ComponentProps } from 'react';
import { bacaRupiah } from '@ranata/shared';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const format = (n: number | null) => (n === null ? '' : new Intl.NumberFormat('id-ID').format(n));

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'onBlur'> {
  nilai: number | null;
  /** NaN berarti isian tidak terbaca sebagai rupiah, supaya validasi form menolaknya. */
  ubah: (n: number | null) => void;
  selesai?: () => void;
}

/** Menerima "99000", "99.000", atau "Rp99.000", dan merapikannya saat ditinggal. */
export function InputRupiah({ nilai, ubah, selesai, className, ...sisa }: Props) {
  const [ketikan, setKetikan] = useState<string | null>(null);
  return (
    <span className="relative block">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-sm text-muted-foreground"
      >
        Rp
      </span>
      <Input
        inputMode="numeric"
        autoComplete="off"
        {...sisa}
        className={cn('pl-9 text-right tabular-nums', className)}
        value={ketikan ?? format(Number.isNaN(nilai) ? null : nilai)}
        onChange={(e) => {
          const t = e.target.value;
          setKetikan(t);
          ubah(t.trim() === '' ? null : (bacaRupiah(t) ?? Number.NaN));
        }}
        onBlur={() => {
          if (!Number.isNaN(nilai)) setKetikan(null);
          selesai?.();
        }}
      />
    </span>
  );
}

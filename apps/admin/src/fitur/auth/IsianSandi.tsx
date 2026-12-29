import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';

/** Isian kata sandi yang bisa diperlihatkan, supaya salah ketik ketahuan sebelum dikirim. */
export function IsianSandi(props: Omit<ComponentProps<typeof Input>, 'type'>) {
  const [tampak, setTampak] = useState(false);
  const Ikon = tampak ? EyeOff : Eye;
  return (
    <div className="relative">
      <Input {...props} type={tampak ? 'text' : 'password'} className="pr-12" />
      <button
        type="button"
        onClick={() => setTampak(!tampak)}
        aria-label={tampak ? 'Sembunyikan sandi' : 'Perlihatkan sandi'}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-muted-foreground hover:text-foreground"
      >
        <Ikon className="size-4" aria-hidden />
      </button>
    </div>
  );
}

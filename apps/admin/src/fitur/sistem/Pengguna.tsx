import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Judul } from '@/components/bersama/Judul';
import { Gagal, Kosong, Memuat } from '@/components/bersama/Keadaan';
import { PanelForm } from '@/components/bersama/PanelForm';
import { useOwner, useSesi } from '@/fitur/auth/sesi';
import { panggilFungsi, ubahPengguna, useAksi, usePengguna, type Pengguna as Orang } from '@/lib/data';
import type { Peran } from '@/lib/tipe';

const PILIH = 'h-9 rounded-md border border-input bg-card px-3 pointer-coarse:h-11';
const KUNCI = [['pengguna'], ['riwayat']];

export function Pengguna() {
  const owner = useOwner();
  const { sesi } = useSesi();
  const q = usePengguna();
  const [undang, setUndang] = useState(false);
  const ubah = useAksi(
    ({ o, nilai }: { o: Orang; nilai: Partial<Pick<Orang, 'role' | 'is_active'>> }) =>
      ubahPengguna(o.id, nilai),
    {
      sukses: ({ o }) => `Akses ${o.full_name} diperbarui.`,
      kunci: KUNCI,
    },
  );

  if (!owner) return <Kosong judul="Khusus owner">Minta owner kalau perlu mengubah akses pengguna.</Kosong>;
  if (q.isPending) return <Memuat />;
  if (q.isError) return <Gagal galat={q.error} ulang={() => void q.refetch()} />;
  return (
    <>
      <Judul
        teks="Pengguna"
        ket="Editor bisa mengubah isi situs dan menerbitkan. Owner juga bisa mengatur pengguna dan menghapus permanen."
      >
        <Button onClick={() => setUndang(true)}>
          <UserPlus /> Undang pengguna
        </Button>
      </Judul>
      <ul className="divide-y rounded-lg border bg-card">
        {q.data.map((o) => {
          const saya = o.id === sesi?.idPengguna;
          return (
            <li key={o.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium">
                  {o.full_name} {saya && <span className="font-normal text-muted-foreground">(kamu)</span>}
                </p>
                <p className="text-sm break-all text-muted-foreground">{o.email}</p>
              </div>
              <select
                className={PILIH}
                aria-label={`Peran ${o.full_name}`}
                value={o.role}
                disabled={saya}
                onChange={(e) => ubah.mutate({ o, nilai: { role: e.target.value as Peran } })}
              >
                <option value="editor">Editor</option>
                <option value="owner">Owner</option>
              </select>
              <Label className="min-h-9">
                <Switch
                  checked={o.is_active}
                  disabled={saya}
                  onCheckedChange={(is_active) => ubah.mutate({ o, nilai: { is_active } })}
                />
                {o.is_active ? 'Aktif' : 'Nonaktif'}
                <span className="sr-only"> {o.full_name}</span>
              </Label>
            </li>
          );
        })}
      </ul>
      {undang && <FormUndang tutup={() => setUndang(false)} />}
    </>
  );
}

function FormUndang({ tutup }: { tutup: () => void }) {
  const [isi, setIsi] = useState({ full_name: '', email: '', role: 'editor' });
  const kirim = useAksi((v: typeof isi) => panggilFungsi('undang-pengguna', v), {
    sukses: (v) => `Undangan dikirim ke ${v.email}.`,
    kunci: KUNCI,
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    kirim.mutate(isi, { onSuccess: tutup });
  };
  return (
    <PanelForm
      judul="Undang pengguna"
      ket="Mereka menerima email berisi tautan untuk membuat kata sandi."
      berubah={isi.full_name !== '' || isi.email !== ''}
      sibuk={kirim.isPending}
      tutup={tutup}
      kirim={submit}
      tombol="Kirim undangan"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="nama-undang">Nama</Label>
        <Input
          id="nama-undang"
          value={isi.full_name}
          onChange={(e) => setIsi({ ...isi, full_name: e.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="email-undang">Email</Label>
        <Input
          id="email-undang"
          type="email"
          value={isi.email}
          onChange={(e) => setIsi({ ...isi, email: e.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="peran-undang">Peran</Label>
        <select
          id="peran-undang"
          className={PILIH}
          value={isi.role}
          onChange={(e) => setIsi({ ...isi, role: e.target.value })}
        >
          <option value="editor">Editor</option>
          <option value="owner">Owner</option>
        </select>
      </div>
    </PanelForm>
  );
}

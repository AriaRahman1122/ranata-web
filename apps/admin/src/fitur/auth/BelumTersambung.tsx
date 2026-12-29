import { Bingkai } from './Bingkai';

export const BelumTersambung = () => (
  <Bingkai judul="Admin sedang disiapkan">
    <p className="text-muted-foreground">
      Database belum tersambung, jadi belum ada yang bisa masuk. Situs publik tetap berjalan normal.
    </p>
  </Bingkai>
);

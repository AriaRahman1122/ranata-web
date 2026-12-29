import type { ReactNode } from 'react';
import foto from '@/bawaan/masuk.webp';
import logo from '@/logo.svg';

export function Bingkai({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-[minmax(26rem,1fr)_1.3fr]">
      <div className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-sm">
          <img src={logo} alt="PT Ranata Estetika Prima" width={150} height={75} className="mb-10" />
          <h1 className="mb-6 text-2xl font-semibold">{judul}</h1>
          {children}
        </div>
      </div>
      <img src={foto} alt="" className="hidden h-dvh w-full object-cover lg:sticky lg:top-0 lg:block" />
    </main>
  );
}

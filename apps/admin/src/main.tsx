import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { terimaTautanEmail } from '@/fitur/auth/tautan-email';
import { BelumTersambung } from '@/fitur/auth/BelumTersambung';
import { SesiProvider } from '@/fitur/auth/sesi';
import { tersambung } from '@/lib/supabase';
import { buatRouter } from './rute';
import './index.css';

const klien = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000, retry: 1 } },
});

// GitHub Pages tidak bisa mengirim header anti-bingkai, jadi admin menolak tampil di dalam halaman lain.
if (window.top !== window.self) {
  document.body.textContent = 'Admin Ranata tidak bisa dibuka di dalam halaman lain.';
  throw new Error('Admin dibuka di dalam bingkai');
}

// Harus selesai sebelum router dibuat: token undangan dan router sama-sama memakai hash.
await terimaTautanEmail();

createRoot(document.getElementById('akar')!).render(
  <StrictMode>
    {tersambung ? (
      <QueryClientProvider client={klien}>
        <SesiProvider>
          <TooltipProvider>
            <RouterProvider router={buatRouter()} />
          </TooltipProvider>
        </SesiProvider>
        <Toaster position="top-center" richColors closeButton />
      </QueryClientProvider>
    ) : (
      <BelumTersambung />
    )}
  </StrictMode>,
);

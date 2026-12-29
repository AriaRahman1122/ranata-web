import {
  Building2,
  CircleHelp,
  FolderTree,
  History,
  Images,
  LayoutDashboard,
  Link2,
  ListOrdered,
  type LucideIcon,
  MapPin,
  Package,
  ReceiptText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';

interface Butir {
  ke: string;
  teks: string;
  ikon: LucideIcon;
  khususOwner?: boolean;
}

export const MENU: { judul: string | null; isi: Butir[] }[] = [
  {
    judul: null,
    isi: [
      { ke: '/', teks: 'Ringkasan', ikon: LayoutDashboard },
      { ke: '/terbitkan', teks: 'Pratinjau & terbitkan', ikon: Upload },
    ],
  },
  {
    judul: 'Harga',
    isi: [
      { ke: '/harga', teks: 'Treatment & harga', ikon: ReceiptText },
      { ke: '/paket', teks: 'Paket', ikon: Package },
      { ke: '/kategori', teks: 'Kategori', ikon: FolderTree },
      { ke: '/langkah', teks: 'Langkah treatment', ikon: ListOrdered },
    ],
  },
  {
    judul: 'Isi situs',
    isi: [
      { ke: '/produk', teks: 'Produk', ikon: ShoppingBag },
      { ke: '/tautan', teks: 'Tautan & kontak', ikon: Link2 },
      { ke: '/profil', teks: 'Profil perusahaan', ikon: Building2 },
      { ke: '/lokasi', teks: 'Lokasi & jam buka', ikon: MapPin },
      { ke: '/tim', teks: 'Tim', ikon: Stethoscope },
      { ke: '/galeri', teks: 'Galeri', ikon: Images },
      { ke: '/faq', teks: 'FAQ', ikon: CircleHelp },
    ],
  },
  {
    judul: 'Sistem',
    isi: [
      { ke: '/pengaturan', teks: 'Pengaturan', ikon: Settings },
      { ke: '/riwayat', teks: 'Riwayat perubahan', ikon: History },
      { ke: '/sampah', teks: 'Sampah', ikon: Trash2 },
      { ke: '/pengguna', teks: 'Pengguna', ikon: Users, khususOwner: true },
      { ke: '/keamanan', teks: 'Keamanan akun', ikon: ShieldCheck },
    ],
  },
];

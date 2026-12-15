
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileBarChart,
  Home,
  Inbox,
  List,
  Loader,
  MapPin,
  MessageSquareWarning,
  Monitor,
  Plus,
  Star,
  Tags,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';

const item = (label, href, icon) => ({
  label,
  href,
  icon,
});

const dashboard = item('Dashboard', '/dashboard', Home);

const daftar = (label) =>
  item(label, '/pengaduan', Inbox);

const diproses = (label) =>
  item(label, '/pengaduan/diproses', Loader);

const riwayat = (label) =>
  item(label, '/pengaduan/riwayat', CheckCircle2);

const statistik = item('Statistik', '/statistik', BarChart3);
const peta = item('Peta Sebaran', '/peta', MapPin);

const umum = [
  item('Notifikasi', '/notifikasi', Bell),
];

// Pusat Bantuan dan Keluar ada di dasar sidebar.
// Profil melalui menu navbar.
export const MENU = {
  'Admin Provinsi': [
      dashboard,
      item('Manajemen OPD', '/admin-provinsi/opd', Building2),
      item('Manajemen Akun', '/admin-provinsi/akun', Users),
      item('Kategori Pengaduan', '/admin-provinsi/kategori', Tags),
      daftar('Distribusi Pengaduan'),
      item('Keberatan', '/keberatan', MessageSquareWarning),
      statistik,
      peta,
      item('Laporan', '/laporan', FileBarChart),
      ...umum,
  ],

  'Admin Instansi': [
      {
          ...dashboard,
          label: 'Dashboard Instansi',
      },
      daftar('Pengaduan Masuk'),
      diproses('Pengaduan Diproses'),
      peta,
      item('Penugasan Petugas', '/penugasan', UserPlus),
      riwayat('Riwayat Pengaduan'),
      item('Laporan', '/laporan', FileBarChart),
      item('Manajemen Petugas', '/petugas', UserCog),
      ...umum,
  ],

  Petugas: [
      {
          ...dashboard,
          label: 'Dashboard Petugas',
      },
      daftar('Tugas Saya'),
      diproses('Sedang Ditangani'),
      riwayat('Riwayat Penanganan'),
      ...umum,
  ],

  Pimpinan: [
      {
          ...dashboard,
          label: 'Dashboard Pengawasan',
      },
      statistik,
      peta,
      item('Monitoring Instansi', '/monitoring', Monitor),
      item('Laporan Kinerja', '/laporan', ClipboardList),
      item('Evaluasi Pelayanan', '/evaluasi', Star),
      ...umum,
  ],

  Masyarakat: [
      {
          ...dashboard,
          label: 'Ringkasan',
      },
      item('Buat Pengaduan', '/pengaduan/buat', Plus),
      item('Riwayat Pengaduan', '/pengaduan', List),
      item('Lacak Pengaduan', '/lacak', MapPin),
      item('Ajukan Keberatan', '/keberatan', MessageSquareWarning),
      item('Notifikasi', '/notifikasi', Bell),
  ],
};

import { BarChart3, Bell, Building2, CheckCircle2, ClipboardList, FileBarChart, Home, Inbox, List, Loader, MapPin, MessageSquareWarning, Monitor, Plus, Star, Tags, UserCog, UserPlus, Users } from 'lucide-react';

const item = (label, href, icon) => ({ label, href, icon });
const dashboard = item('Dashboard', '/dashboard', Home);
const daftar = (label) => item(label, '/pengaduan', Inbox);
const diproses = (label) => item(label, '/pengaduan/diproses', Loader);
const riwayat = (label) => item(label, '/pengaduan/riwayat', CheckCircle2);

// Pusat Bantuan dan Keluar ada di dasar sidebar; profil lewat menu di navbar.
export const MENU = {
    'Admin Provinsi': [
        dashboard,
        item('Manajemen OPD', '/admin-provinsi/opd', Building2),
        item('Manajemen Akun', '/admin-provinsi/akun', Users),
        item('Kategori Pengaduan', '/admin-provinsi/kategori', Tags),
        daftar('Distribusi Pengaduan'),
        item('Keberatan', '/keberatan', MessageSquareWarning),
        item('Statistik', '/statistik', BarChart3),
        item('Laporan', '/laporan', FileBarChart),
    ],
    'Admin Instansi': [
        { ...dashboard, label: 'Dashboard Instansi' },
        daftar('Pengaduan Masuk'),
        diproses('Pengaduan Diproses'),
        item('Penugasan Petugas', '/penugasan', UserPlus),
        riwayat('Riwayat Pengaduan'),
        item('Laporan', '/laporan', FileBarChart),
        item('Manajemen Petugas', '/petugas', UserCog),
    ],
    Petugas: [
        { ...dashboard, label: 'Dashboard Petugas' },
        daftar('Tugas Saya'),
        diproses('Sedang Ditangani'),
        riwayat('Riwayat Penanganan'),
    ],
    Pimpinan: [
        { ...dashboard, label: 'Dashboard Pengawasan' },
        item('Statistik Pengaduan', '/statistik', BarChart3),
        item('Monitoring Instansi', '/monitoring', Monitor),
        item('Laporan Kinerja', '/laporan', ClipboardList),
        item('Evaluasi Pelayanan', '/evaluasi', Star),
    ],
    Masyarakat: [
        { ...dashboard, label: 'Ringkasan' },
        item('Buat Pengaduan', '/pengaduan/buat', Plus),
        item('Riwayat Pengaduan', '/pengaduan', List),
        item('Lacak Pengaduan', '/lacak', MapPin),
        item('Ajukan Keberatan', '/keberatan', MessageSquareWarning),
        item('Notifikasi', '/notifikasi', Bell),
    ],
};

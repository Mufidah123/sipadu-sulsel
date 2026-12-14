import { BarChart3, Bell, Building2, FilePlus2, Inbox, LayoutDashboard, MessageSquareWarning, Search, Tags, UserRound, Users } from 'lucide-react';

const item = (label, href, icon) => ({ label, href, icon });
const dashboard = item('Dashboard', '/dashboard', LayoutDashboard);
const daftar = (label) => item(label, '/pengaduan', Inbox);
const statistik = item('Statistik', '/statistik', BarChart3);
const umum = [item('Notifikasi', '/notifikasi', Bell), item('Profil Saya', '/profil', UserRound)];

export const MENU = {
    'Admin Provinsi': [
        dashboard,
        item('Manajemen OPD', '/admin-provinsi/opd', Building2),
        item('Manajemen Akun', '/admin-provinsi/akun', Users),
        item('Kategori Pengaduan', '/admin-provinsi/kategori', Tags),
        daftar('Distribusi Pengaduan'),
        item('Keberatan', '/keberatan', MessageSquareWarning),
        statistik,
        ...umum,
    ],
    'Admin Instansi': [dashboard, daftar('Pengaduan Masuk'), ...umum],
    Petugas: [dashboard, daftar('Tugas Saya'), ...umum],
    Pimpinan: [dashboard, statistik, daftar('Daftar Pengaduan'), ...umum],
    Masyarakat: [
        dashboard,
        item('Buat Pengaduan', '/pengaduan/buat', FilePlus2),
        daftar('Riwayat Pengaduan'),
        item('Lacak Pengaduan', '/lacak', Search),
        item('Ajukan Keberatan', '/keberatan', MessageSquareWarning),
        ...umum,
    ],
};

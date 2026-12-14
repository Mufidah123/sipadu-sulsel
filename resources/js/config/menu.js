import { BarChart3, Bell, Building2, Home, Inbox, List, MapPin, MessageSquareWarning, Plus, Tags, Users } from 'lucide-react';

const item = (label, href, icon) => ({ label, href, icon });
const dashboard = item('Dashboard', '/dashboard', Home);
const daftar = (label) => item(label, '/pengaduan', Inbox);
const statistik = item('Statistik', '/statistik', BarChart3);
const umum = [item('Notifikasi', '/notifikasi', Bell)];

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
    'Admin Instansi': [{ ...dashboard, label: 'Dashboard Instansi' }, daftar('Pengaduan Masuk'), ...umum],
    Petugas: [{ ...dashboard, label: 'Dashboard Petugas' }, daftar('Tugas Saya'), ...umum],
    Pimpinan: [{ ...dashboard, label: 'Dashboard Pengawasan' }, statistik, daftar('Daftar Pengaduan'), ...umum],
    Masyarakat: [
        { ...dashboard, label: 'Ringkasan' },
        item('Buat Pengaduan', '/pengaduan/buat', Plus),
        item('Riwayat Pengaduan', '/pengaduan', List),
        item('Lacak Pengaduan', '/lacak', MapPin),
        item('Ajukan Keberatan', '/keberatan', MessageSquareWarning),
        ...umum,
    ],
};

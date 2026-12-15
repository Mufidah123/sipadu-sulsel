import { router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import Button from '../../Components/Button';
import StatusTabs from '../../Components/StatusTabs';
import Card from '../../Components/Card';
import Pagination from '../../Components/Pagination';
import PengaduanTable from '../../Components/PengaduanTable';
import AppLayout from '../../Layouts/AppLayout';

const STATUS = ['Menunggu Verifikasi', 'Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Persetujuan', 'Menunggu Konfirmasi', 'Selesai', 'Ditolak'];
const JUDUL = { Masyarakat: 'Riwayat Pengaduan', 'Admin Instansi': 'Pengaduan Masuk', Petugas: 'Tugas Saya', 'Admin Provinsi': 'Distribusi Pengaduan' };
const GAYA = 'rounded-xl border-slate-200 bg-white text-sm shadow-sm transition hover:border-accent focus:border-accent focus:ring-accent';

const TAMPIL = {
    diproses: ['Pengaduan Diproses', 'Pengaduan yang sedang ditindaklanjuti.'],
    riwayat: ['Riwayat Pengaduan', 'Pengaduan yang sudah selesai atau ditutup.'],
};
const PETUGAS = { diproses: 'Sedang Ditangani', riwayat: 'Riwayat Penanganan' };

export default function Index({ pengaduan, filter, tab, tampil }) {
    const { user } = usePage().props.auth;

    const saring = (e) => {
        e.preventDefault();
        router.get(window.location.pathname, Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)));
    };

    return (
        <AppLayout
            title={tampil ? (user.peran === 'Petugas' ? PETUGAS[tampil] : TAMPIL[tampil][0]) : JUDUL[user.peran] ?? 'Daftar Pengaduan'}
            subtitle={tampil ? TAMPIL[tampil][1] : user.peran === 'Masyarakat' ? 'Semua laporan yang pernah Anda kirimkan.' : undefined}
            action={user.peran === 'Masyarakat' && (
                <Button href="/pengaduan/buat" variant="accent" className="px-5 py-3">
                    <Plus size={16} /> Buat Pengaduan
                </Button>
            )}
        >
            {!tampil && <StatusTabs tab={tab} aktif={filter.kelompok} />}
            <Card>
                <form key={JSON.stringify(filter)} onSubmit={saring} className="mb-4 flex flex-wrap gap-2">
                    <input name="cari" defaultValue={filter.cari} placeholder="Nomor tiket atau judul" aria-label="Cari" className={`${GAYA} !border-0 !bg-canvas !shadow-none w-72 max-w-full`} />
                    <select name="status" defaultValue={filter.status} aria-label="Status" className={GAYA}>
                        <option value="">Semua status</option>
                        {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <input type="date" name="dari" defaultValue={filter.dari} aria-label="Dari tanggal" className={GAYA} />
                    <input type="date" name="sampai" defaultValue={filter.sampai} aria-label="Sampai tanggal" className={GAYA} />
                    <Button variant="accent">Terapkan</Button>
                </form>
                <PengaduanTable rows={pengaduan.data} />
                <Pagination data={pengaduan} />
            </Card>
        </AppLayout>
    );
}

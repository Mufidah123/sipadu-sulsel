import { Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import StatusTabs from '../../Components/StatusTabs';
import Card from '../../Components/Card';
import Pagination from '../../Components/Pagination';
import PengaduanTable from '../../Components/PengaduanTable';
import AppLayout from '../../Layouts/AppLayout';

const STATUS = ['Menunggu Verifikasi', 'Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Konfirmasi', 'Selesai', 'Ditolak'];
const JUDUL = { Masyarakat: 'Riwayat Pengaduan', 'Admin Instansi': 'Pengaduan Masuk', Petugas: 'Tugas Saya', 'Admin Provinsi': 'Distribusi Pengaduan' };
const GAYA = 'rounded-xl border-slate-200 text-sm';

export default function Index({ pengaduan, filter, tab }) {
    const { user } = usePage().props.auth;

    const saring = (e) => {
        e.preventDefault();
        router.get('/pengaduan', Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)));
    };

    return (
        <AppLayout
            title={JUDUL[user.peran] ?? 'Daftar Pengaduan'}
            subtitle={user.peran === 'Masyarakat' ? 'Semua laporan yang pernah Anda kirimkan.' : undefined}
            action={user.peran === 'Masyarakat' && (
                <Link href="/pengaduan/buat" className="flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white">
                    <Plus size={16} /> Buat Pengaduan
                </Link>
            )}
        >
            <StatusTabs tab={tab} aktif={filter.kelompok} />
            <Card>
                <form key={JSON.stringify(filter)} onSubmit={saring} className="mb-4 flex flex-wrap gap-2">
                    <input name="cari" defaultValue={filter.cari} placeholder="Nomor tiket atau judul" aria-label="Cari" className={GAYA} />
                    <select name="status" defaultValue={filter.status} aria-label="Status" className={GAYA}>
                        <option value="">Semua status</option>
                        {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <input type="date" name="dari" defaultValue={filter.dari} aria-label="Dari tanggal" className={GAYA} />
                    <input type="date" name="sampai" defaultValue={filter.sampai} aria-label="Sampai tanggal" className={GAYA} />
                    <button className="rounded-xl bg-accent px-4 text-sm font-semibold text-white">Terapkan</button>
                </form>
                <PengaduanTable rows={pengaduan.data} />
                <Pagination data={pengaduan} />
            </Card>
        </AppLayout>
    );
}

import { router } from '@inertiajs/react';
import Card from '../../Components/Card';
import PengaduanTable from '../../Components/PengaduanTable';
import AppLayout from '../../Layouts/AppLayout';

export default function Index({ pengaduan, cari }) {
    const telusuri = (e) => {
        e.preventDefault();
        router.get('/pengaduan', { cari: e.target.cari.value });
    };

    return (
        <AppLayout title="Pengaduan">
            <form onSubmit={telusuri}>
                <input name="cari" defaultValue={cari} placeholder="Cari nomor tiket atau judul, lalu Enter" className="w-full max-w-md rounded-full border-slate-200 text-sm" />
            </form>
            <Card>
                <PengaduanTable rows={pengaduan} />
            </Card>
        </AppLayout>
    );
}

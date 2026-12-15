import { router } from '@inertiajs/react';
import Card from '../Components/Card';
import Peta from '../Components/Peta';
import AppLayout from '../Layouts/AppLayout';

const STATUS = ['Menunggu Verifikasi', 'Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Konfirmasi', 'Selesai', 'Ditolak', 'Dibatalkan'];

export default function Sebaran({ titik, kategori, filter }) {
    const saring = (k, v) => router.get('/peta', { ...filter, [k]: v }, { preserveState: true });
    const pilih = (k, label, opsi) => (
        <select aria-label={label} value={filter[k] ?? ''} onChange={(e) => saring(k, e.target.value)} className="rounded-lg border-slate-300">
            <option value="">{label}</option>
            {opsi.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
    );
    return (
        <AppLayout title="Peta Sebaran">
            <Card className="space-y-3">
                <div className="flex flex-wrap gap-3">{pilih('status', 'Semua status', STATUS.map((s) => [s, s]))}{pilih('kategori', 'Semua kategori', kategori)}</div>
                <Peta titik={titik} />
            </Card>
        </AppLayout>
    );
}

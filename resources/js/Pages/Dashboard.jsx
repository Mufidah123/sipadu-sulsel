import { usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, Hourglass, MessageSquare } from 'lucide-react';
import Card from '../Components/Card';
import DonutChart from '../Components/DonutChart';
import LineChart from '../Components/LineChart';
import PengaduanTable from '../Components/PengaduanTable';
import StatCard from '../Components/StatCard';
import AppLayout from '../Layouts/AppLayout';

const KARTU = [
    { key: 'total', label: 'Total Pengaduan', icon: MessageSquare, warna: 'biru' },
    { key: 'selesai', label: 'Selesai', icon: CheckCircle2, warna: 'hijau' },
    { key: 'proses', label: 'Dalam Proses', icon: Clock, warna: 'oranye' },
    { key: 'menunggu', label: 'Menunggu Verifikasi', icon: Hourglass, warna: 'merah' },
];

export default function Dashboard({ ringkasan, statistik, terbaru }) {
    const { user } = usePage().props.auth;

    return (
        <AppLayout title={`Selamat datang, ${user.nama}`} subtitle="Ringkasan pengaduan Anda">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {KARTU.map(({ key, ...k }) => <StatCard key={key} {...k} value={ringkasan[key]} />)}
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
                <Card title="Tren pengaduan per bulan" className="xl:col-span-2">
                    <LineChart data={statistik['Per bulan']} series={[{ key: 'jumlah', label: 'Total', warna: '#2563eb' }]} />
                </Card>
                <Card title="Pengaduan per OPD">
                    <DonutChart data={statistik['Per OPD']} />
                </Card>
            </div>
            <Card title="Pengaduan terbaru">
                <PengaduanTable rows={terbaru} />
            </Card>
        </AppLayout>
    );
}

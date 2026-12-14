import { Link, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, Eye, Hourglass, MessageSquare } from 'lucide-react';
import Card from '../../Components/Card';
import DataTable from '../../Components/DataTable';
import DonutChart from '../../Components/DonutChart';
import LineChart from '../../Components/LineChart';
import StatCard from '../../Components/StatCard';
import StatusBadge from '../../Components/StatusBadge';
import AppLayout from '../../Layouts/AppLayout';

const KARTU = [
    { key: 'total', label: 'Total Pengaduan', icon: MessageSquare, warna: 'biru' },
    { key: 'selesai', label: 'Selesai', icon: CheckCircle2, warna: 'hijau' },
    { key: 'proses', label: 'Dalam Proses', icon: Clock, warna: 'oranye' },
    { key: 'menunggu', label: 'Menunggu Verifikasi', icon: Hourglass, warna: 'merah' },
];
const GARIS = [
    { key: 'total', label: 'Total', warna: '#2563eb' },
    { key: 'selesai', label: 'Selesai', warna: '#159A91' },
    { key: 'proses', label: 'Dalam Proses', warna: '#D97706' },
];
const KOLOM = [
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'kategori', label: 'Kategori' },
    { key: 'instansi', label: 'OPD' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'aksi', label: 'Aksi', render: (r) => <Link href={`/pengaduan/${r.id}`} aria-label={`Lihat ${r.nomor_tiket}`} className="text-secondary"><Eye size={18} /></Link> },
];

export default function Dashboard({ ringkasan, statistik, terbaru, tren, hariRespons, ditolak }) {
    const { user } = usePage().props.auth;
    const [lalu, kini] = tren.slice(-2);
    const selisih = (key) => (lalu[key] ? Math.round(((kini[key] - lalu[key]) / lalu[key]) * 100) : null);
    const persen = ringkasan.total ? Math.round((ringkasan.selesai / ringkasan.total) * 100) : 0;
    const rincian = [
        ['Rata-rata waktu tindak lanjut', hariRespons == null ? '-' : `${hariRespons.toLocaleString('id-ID')} hari`],
        ['Masih diproses', `${ringkasan.proses} laporan`],
        ['Ditolak', `${ditolak} laporan`],
    ];

    return (
        <AppLayout title={`Selamat Datang, ${user.nama}!`} subtitle="Berikut ringkasan kinerja pengaduan di Provinsi Sulawesi Selatan">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {KARTU.map(({ key, ...k }) => <StatCard key={key} {...k} value={ringkasan[key]} selisih={selisih(key)} />)}
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
                <Card title="Tren Pengaduan 6 Bulan Terakhir" className="xl:col-span-2">
                    <LineChart data={tren} series={GARIS} />
                </Card>
                <Card title="Pengaduan per OPD">
                    <DonutChart data={statistik['Per OPD']} />
                </Card>
                <Card
                    title="Pengaduan Terbaru"
                    className="xl:col-span-2"
                    action={<Link href="/pengaduan" className="rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-primary">Lihat Semua →</Link>}
                >
                    <DataTable columns={KOLOM} rows={terbaru} />
                </Card>
                <Card title="Kinerja Penanganan">
                    <div className="mx-auto grid h-36 w-36 place-items-center rounded-full" style={{ background: `conic-gradient(#159A91 ${persen}%, #e2e8f0 0)` }}>
                        <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-2xl font-bold text-primary">{persen}%</div>
                    </div>
                    <p className="mt-2 text-center text-sm font-semibold text-primary">Tingkat Penyelesaian</p>
                    <dl className="mt-4 space-y-2 text-sm">
                        {rincian.map(([label, nilai]) => (
                            <div key={label} className="flex justify-between gap-3">
                                <dt className="text-neutral">{label}</dt>
                                <dd className="font-semibold text-primary">{nilai}</dd>
                            </div>
                        ))}
                    </dl>
                </Card>
            </div>
        </AppLayout>
    );
}

import { Link } from '@inertiajs/react';
import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import Pagination from '../Components/Pagination';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const KOLOM = [
    { key: 'nomor_tiket', label: 'Tiket' },
    { key: 'judul', label: 'Judul' },
    { key: 'kategori', label: 'Kategori' },
    { key: 'petugas', label: 'Petugas', render: (r) => r.petugas ?? <span className="text-danger">Belum ditugaskan</span> },
    { key: 'tenggat', label: 'Tenggat', render: (r) => r.tenggat ?? '-' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge garis status={r.terlambat ? 'Terlambat' : r.status} /> },
    { key: 'aksi', label: 'Aksi', render: (r) => <Link href={`/pengaduan/${r.id}`} className="aksi-teks whitespace-nowrap text-secondary">{r.petugas ? 'Ganti petugas' : 'Tugaskan'}</Link> },
];

export default function Penugasan({ pengaduan, belum }) {
    return (
        <AppLayout title="Penugasan Petugas" subtitle={belum ? `${belum} pengaduan menunggu penugasan.` : 'Semua pengaduan sudah memiliki petugas.'}>
            <Card>
                <DataTable polos columns={KOLOM} rows={pengaduan.data} empty="Belum ada pengaduan yang perlu ditugaskan." />
                <Pagination data={pengaduan} />
            </Card>
        </AppLayout>
    );
}

import { Link } from '@inertiajs/react';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';

const KOLOM = [
    { key: 'nomor_tiket', label: 'Tiket', render: (r) => <Link className="font-semibold text-blue-700" href={`/pengaduan/${r.id}`}>{r.nomor_tiket}</Link> },
    { key: 'judul', label: 'Judul' },
    { key: 'prioritas', label: 'Prioritas' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
];

export default function PengaduanTable({ rows }) {
    return <DataTable columns={KOLOM} rows={rows} />;
}

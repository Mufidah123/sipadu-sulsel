import { Link } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';

const KOLOM = [
    {
        key: 'judul',
        label: 'Nomor & Judul',
        render: (r) => (
            <span className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-secondary"><FileText size={18} /></span>
                <span>
                    <span className="block font-semibold text-primary">{r.judul}</span>
                    <span className="block text-xs text-neutral">{r.nomor_tiket}</span>
                </span>
            </span>
        ),
    },
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'instansi', label: 'Instansi' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.terlambat ? 'Terlambat' : r.status} /> },
    { key: 'aksi', label: 'Aksi', render: (r) => <Link className="whitespace-nowrap font-semibold text-accent" href={`/pengaduan/${r.id}`}>Detail →</Link> },
];

export default function PengaduanTable({ rows }) {
    return <DataTable columns={KOLOM} rows={rows} />;
}

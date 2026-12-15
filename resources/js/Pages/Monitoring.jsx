import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const penilaian = (p) => (p >= 80 ? 'Baik' : p >= 70 ? 'Cukup' : 'Perlu perhatian');

export default function Monitoring({ instansi, berjalan }) {
    const kolom = [
        { key: 'nama', label: 'Instansi' },
        { key: 'total', label: 'Total' },
        { key: 'menunggu', label: 'Menunggu', render: (r) => berjalan[r.id]?.menunggu ?? 0 },
        { key: 'proses', label: 'Diproses', render: (r) => berjalan[r.id]?.proses ?? 0 },
        { key: 'terlambat', label: 'Terlambat', render: (r) => <span className={r.terlambat > 0 ? 'font-semibold text-danger' : ''}>{r.terlambat}</span> },
        { key: 'persen', label: 'Selesai', render: (r) => (
            <span className="flex items-center gap-2">
                <span className="h-2 w-20 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-accent" style={{ width: `${r.persen}%` }} /></span>
                {r.persen}%
            </span>
        ) },
        { key: 'nilai', label: 'Penilaian', render: (r) => <StatusBadge garis status={penilaian(r.persen)} /> },
    ];

    return (
        <AppLayout title="Monitoring Instansi" subtitle="Pantau beban dan keterlambatan penanganan tiap instansi.">
            <Card><DataTable polos columns={kolom} rows={instansi} /></Card>
        </AppLayout>
    );
}

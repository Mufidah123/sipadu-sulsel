import { Download } from 'lucide-react';
import Button from '../Components/Button';
import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const penilaian = (persen) => (persen >= 80 ? 'Baik' : persen >= 70 ? 'Cukup' : 'Perlu perhatian');

const KOLOM = [
    { key: 'nama', label: 'Instansi' },
    { key: 'total', label: 'Total' },
    { key: 'persen', label: 'Selesai', render: (r) => `${r.persen}%` },
    { key: 'terlambat', label: 'Terlambat' },
    { key: 'hari', label: 'Rata-rata (hari)', render: (r) => (r.hari == null ? '-' : Number(r.hari).toLocaleString('id-ID', { minimumFractionDigits: 1 })) },
    { key: 'nilai', label: 'Penilaian', render: (r) => <StatusBadge garis status={penilaian(r.persen)} /> },
];

/** Batang mendatar: satu baris per instansi. */
function BatangMendatar({ data }) {
    const maks = Math.max(1, ...data.map((d) => Number(d.total)));

    return (
        <ul className="space-y-3 text-sm">
            {data.map((d) => (
                <li key={d.id} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-3">
                    <span className="truncate text-slate-700" title={d.nama}>{d.nama}</span>
                    <span className="h-3 rounded-full bg-secondary transition-all duration-500" style={{ width: `${(d.total / maks) * 100}%` }} />
                    <b className="text-primary">{d.total}</b>
                </li>
            ))}
        </ul>
    );
}

/** Batang tegak: kategori terbanyak berwarna hijau tosca. */
function BatangTegak({ data }) {
    const maks = Math.max(1, ...data.map((d) => Number(d.jumlah)));

    return (
        <div className="flex h-48 items-end gap-3">
            {data.map((d, i) => (
                <div key={d.nama} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-primary">{d.jumlah}</span>
                    <span
                        title={`${d.nama}: ${d.jumlah}`}
                        className={`w-full rounded-t-md transition-all duration-500 hover:brightness-110 ${i === 0 ? 'bg-accent' : 'bg-secondary/80'}`}
                        style={{ height: `${Math.max(4, (d.jumlah / maks) * 100)}%` }}
                    />
                    <span className="w-full truncate text-center text-xs text-neutral" title={d.nama}>{d.nama}</span>
                </div>
            ))}
        </div>
    );
}

export default function Statistik({ statistik, instansi }) {
    const kategori = [...statistik['Per kategori']].sort((a, b) => b.jumlah - a.jumlah).slice(0, 7);

    return (
        <AppLayout
            title="Statistik dan Laporan"
            subtitle="Perbandingan antar OPD, tren kategori, dan evaluasi kinerja."
            action={<Button href="/statistik/unduh" native><Download size={16} /> Unduh Laporan</Button>}
        >
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <Card title="Perbandingan antar OPD"><BatangMendatar data={instansi} /></Card>
                <Card title="Tren Kategori Pengaduan"><BatangTegak data={kategori} /></Card>
            </div>
            <Card title="Evaluasi Kinerja Instansi">
                <DataTable polos columns={KOLOM} rows={instansi} />
            </Card>
        </AppLayout>
    );
}

import { router, usePage } from '@inertiajs/react';
import { Download } from 'lucide-react';
import Button from '../Components/Button';
import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const GAYA = 'rounded-xl border-slate-200 bg-white text-sm shadow-sm focus:border-accent focus:ring-accent';
const penilaian = (p) => (p >= 80 ? 'Baik' : p >= 70 ? 'Cukup' : 'Perlu perhatian');
const NAMA = [{ key: 'nama', label: 'Nama' }, { key: 'jumlah', label: 'Jumlah' }];

const INSTANSI = [
    { key: 'nama', label: 'Instansi' },
    { key: 'total', label: 'Total' },
    { key: 'persen', label: 'Selesai', render: (r) => `${r.persen}%` },
    { key: 'terlambat', label: 'Terlambat' },
    { key: 'nilai', label: 'Penilaian', render: (r) => <StatusBadge garis status={penilaian(r.persen)} /> },
];

export default function Laporan({ filter, statistik, total, instansi }) {
    const { peran } = usePage().props.auth.user;
    const query = new URLSearchParams(filter).toString();
    const terapkan = (e) => {
        e.preventDefault();
        router.get('/laporan', Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)));
    };
    const baris = (data) => data.map((d) => ({ ...d, id: d.nama }));

    return (
        <AppLayout
            title={peran === 'Pimpinan' ? 'Laporan Kinerja' : 'Laporan'}
            subtitle="Rekap pengaduan berdasarkan periode."
            action={<Button href={`/laporan/unduh${query ? `?${query}` : ''}`} native><Download size={16} /> Unduh Laporan (CSV)</Button>}
        >
            <Card>
                <form key={query} onSubmit={terapkan} className="flex flex-wrap items-end gap-3">
                    <label className="text-sm font-medium text-slate-700">Dari<input type="date" name="dari" defaultValue={filter.dari} className={`${GAYA} mt-1 block`} /></label>
                    <label className="text-sm font-medium text-slate-700">Sampai<input type="date" name="sampai" defaultValue={filter.sampai} className={`${GAYA} mt-1 block`} /></label>
                    <Button variant="accent">Terapkan</Button>
                    <p className="ml-auto text-sm text-neutral">Total pada periode ini: <b className="text-primary">{total}</b> pengaduan</p>
                </form>
            </Card>
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <Card title="Per Status"><DataTable polos columns={NAMA} rows={baris(statistik['Per status'])} /></Card>
                <Card title="Per Kategori"><DataTable polos columns={NAMA} rows={baris(statistik['Per kategori'])} /></Card>
            </div>
            {instansi.length > 0 && <Card title="Kinerja per Instansi"><DataTable polos columns={INSTANSI} rows={instansi} /></Card>}
        </AppLayout>
    );
}

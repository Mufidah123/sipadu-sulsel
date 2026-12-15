import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import Rating from '../Components/Rating';
import AppLayout from '../Layouts/AppLayout';

const KOLOM = [
    { key: 'nama', label: 'Instansi' },
    { key: 'jumlah', label: 'Penilaian masuk' },
    { key: 'rata', label: 'Rata-rata', render: (r) => <span className="flex items-center gap-2"><Rating value={Math.round(r.rata)} small /> <b className="text-primary">{Number(r.rata).toLocaleString('id-ID', { minimumFractionDigits: 1 })}</b></span> },
];

export default function Evaluasi({ rata, jumlah, sebaran, instansi, komentar }) {
    return (
        <AppLayout title="Evaluasi Pelayanan" subtitle="Penilaian warga setelah pengaduan selesai.">
            <div className="grid items-start gap-4 lg:grid-cols-3">
                <Card title="Indeks Kepuasan">
                    {jumlah ? (
                        <>
                            <p className="text-5xl font-extrabold text-primary">{Number(rata).toLocaleString('id-ID', { minimumFractionDigits: 1 })}<span className="text-xl text-neutral"> / 5</span></p>
                            <p className="mb-4 text-sm text-neutral">dari {jumlah} penilaian</p>
                            <ul className="space-y-2 text-sm">
                                {[5, 4, 3, 2, 1].map((n) => (
                                    <li key={n} className="grid grid-cols-[1.5rem_1fr_2rem] items-center gap-2">
                                        <span>{n}★</span>
                                        <span className="h-2 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-warning" style={{ width: `${((sebaran[n] ?? 0) / jumlah) * 100}%` }} /></span>
                                        <b className="text-primary">{sebaran[n] ?? 0}</b>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : <p className="text-sm text-neutral">Belum ada penilaian dari warga.</p>}
                </Card>
                <Card title="Penilaian per Instansi" className="lg:col-span-2"><DataTable polos columns={KOLOM} rows={instansi} empty="Belum ada penilaian." /></Card>
            </div>
            <Card title="Komentar Terbaru">
                {komentar.length === 0 ? <p className="text-sm text-neutral">Belum ada komentar.</p> : (
                    <ul className="divide-y divide-slate-100">
                        {komentar.map((k) => (
                            <li key={k.id} className="py-3 text-sm">
                                <p className="flex items-center justify-between gap-3"><b className="text-primary">{k.judul}</b><span className="text-xs text-neutral">{k.nomor_tiket} · {k.nilai}★</span></p>
                                <p className="mt-1 text-slate-600">{k.komentar}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </AppLayout>
    );
}

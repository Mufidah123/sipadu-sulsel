import { router } from '@inertiajs/react';
import { Check, Clock, FileText, MapPin, Search, X } from 'lucide-react';
import Button from '../Components/Button';
import Card from '../Components/Card';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const BARIS = ['Kategori', 'Wilayah', 'Instansi'];

function Tahap({ t, i, terakhir, berjalan }) {
    const Ikon = t.gagal ? X : berjalan ? Clock : Check;
    const warna = t.gagal ? 'bg-danger' : berjalan ? 'bg-blue-600' : 'bg-accent';

    return (
        <li className="relative flex gap-4 pb-8 last:pb-0">
            {!terakhir && <span className={`absolute left-4 top-8 h-full w-0.5 ${t.selesai ? 'bg-accent' : 'bg-slate-200'}`} />}
            <span className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full ${t.selesai || berjalan ? `${warna} text-white` : 'border-2 border-slate-200 bg-white'}`}>
                {(t.selesai || berjalan) && <Ikon size={16} />}
            </span>
            <span className={`-mt-1 flex min-w-0 flex-1 justify-between gap-3 rounded-xl px-3 py-1 ${berjalan ? 'bg-blue-50' : ''}`}>
                <span>
                    <span className={`block font-bold ${t.selesai || berjalan ? 'text-primary' : 'text-slate-500'}`}>{t.judul}</span>
                    <span className="block text-sm text-slate-500">{t.uraian}</span>
                </span>
                <span className="shrink-0 text-sm text-slate-500">{t.tanggal ?? 'Menunggu'}</span>
            </span>
        </li>
    );
}

export default function Lacak({ tiket, hasil }) {
    const cari = (e) => {
        e.preventDefault();
        router.get('/lacak', { tiket: e.target.tiket.value }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Lacak Pengaduan" subtitle="Lihat tahapan penanganan laporan secara kronologis.">
            <Card>
                <form onSubmit={cari}>
                    <label htmlFor="tiket" className="mb-1 block text-sm font-semibold text-primary">Nomor laporan</label>
                    <div className="flex flex-wrap gap-3">
                        <span className="relative min-w-0 flex-1">
                            <Search size={16} className="absolute left-3 top-3.5 text-slate-500" />
                            <input id="tiket" name="tiket" defaultValue={tiket} placeholder="SIP-2026-0001" className="w-full rounded-lg border-slate-300 pl-9 text-sm focus:border-accent focus:ring-accent" />
                        </span>
                        <Button variant="accent" className="px-8"><MapPin size={16} /> Lacak</Button>
                    </div>
                    {tiket && !hasil && <p role="alert" className="mt-3 text-sm text-danger">Nomor laporan “{tiket}” tidak ditemukan. Periksa kembali nomornya.</p>}
                </form>
            </Card>

            {hasil && (
                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <Card title="Tahapan Penanganan" className="lg:col-span-2">
                        <ol className="mt-2">
                            {hasil.tahap.map((t, i) => <Tahap key={t.judul} t={t} i={i} terakhir={i === hasil.tahap.length - 1} berjalan={hasil.berjalan === i} />)}
                        </ol>
                    </Card>
                    <div className="space-y-4">
                        <Card>
                            <h2 className="text-lg font-bold text-primary">{hasil.nomor_tiket}</h2>
                            <p className="text-sm text-slate-500">{hasil.judul}</p>
                            <div className="mt-3"><StatusBadge status={hasil.status} /></div>
                            <div className="mt-5 flex justify-between text-sm text-slate-600">
                                <span>Progres</span><b className="text-primary">Tahap {hasil.posisi} dari {hasil.total}</b>
                            </div>
                            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={hasil.posisi} aria-valuemax={hasil.total}>
                                <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(hasil.posisi / hasil.total) * 100}%` }} />
                            </div>
                            <dl className="mt-5 space-y-3 text-sm">
                                {BARIS.map((b) => (
                                    <div key={b} className="flex justify-between gap-3">
                                        <dt className="text-slate-500">{b}</dt>
                                        <dd className="text-right font-semibold text-primary">{hasil[b.toLowerCase()] ?? '-'}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Card>
                        <Button href={`/pengaduan/${hasil.id}`} variant="soft" className="w-full py-3"><FileText size={16} /> Lihat Detail Pengaduan</Button>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Clock, Eye, MessageSquare } from 'lucide-react';
import Button from '../Components/Button';
import Card from '../Components/Card';
import DataTable from '../Components/DataTable';
import DonutChart from '../Components/DonutChart';
import KinerjaCard from '../Components/KinerjaCard';
import LineChart from '../Components/LineChart';
import StatCard from '../Components/StatCard';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const GARIS = [
    { key: 'total', label: 'Total', warna: '#2563eb' },
    { key: 'selesai', label: 'Selesai', warna: '#159A91' },
    { key: 'proses', label: 'Dalam Proses', warna: '#D97706' },
];

const status = { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.terlambat ? 'Terlambat' : r.status} /> };
const lihat = { key: 'aksi', label: 'Aksi', render: (r) => <Link href={`/pengaduan/${r.id}`} aria-label={`Lihat ${r.nomor_tiket}`} className="inline-grid rounded-full p-1.5 text-secondary transition duration-150 hover:bg-blue-50 hover:text-primary hover:shadow-sm active:scale-90"><Eye size={18} /></Link> };
const kolom = (...isi) => [...isi.map(([key, label]) => ({ key, label })), status, lihat];

const penilaian = (persen) => (persen >= 80 ? 'Baik' : persen >= 70 ? 'Cukup' : 'Perlu perhatian');
const KOLOM_INSTANSI = [
    { key: 'nama', label: 'Instansi' },
    { key: 'total', label: 'Total' },
    { key: 'persen', label: 'Selesai', render: (r) => `${r.persen}%` },
    { key: 'terlambat', label: 'Terlambat' },
    { key: 'nilai', label: 'Penilaian', render: (r) => <StatusBadge status={penilaian(r.persen)} /> },
];

// Satu tata letak untuk empat peran; hanya isinya yang berbeda
const PERAN = {
    'Admin Provinsi': {
        uraian: 'Berikut ringkasan kinerja pengaduan di Provinsi Sulawesi Selatan',
        donat: ['Pengaduan per OPD', 'Per OPD'],
        tabel: ['Pengaduan Terbaru', kolom(['tanggal', 'Tanggal'], ['kategori', 'Kategori'], ['instansi', 'OPD'])],
        kinerja: 'Kinerja Penanganan',
        saring: 'Seluruh OPD',
        waktu: 'Rata-rata Waktu Tindak Lanjut',
        satuan: 'Laporan',
        tepat: 'Sesuai Tenggat',
    },
    'Admin Instansi': {
        uraian: 'Berikut ringkasan pengaduan yang menjadi kewenangan instansi Anda',
        donat: ['Pengaduan per Kategori', 'Per kategori'],
        tabel: ['Pengaduan Masuk Terbaru', kolom(['tanggal', 'Tanggal'], ['kategori', 'Kategori'], ['lokasi', 'Lokasi'])],
        kinerja: 'Kinerja Instansi',
        saring: 'Seluruh Kategori',
        waktu: 'Rata-rata Waktu Tindak Lanjut',
        satuan: 'Laporan',
        tepat: 'Sesuai Tenggat',
    },
    Petugas: {
        uraian: 'Berikut ringkasan tugas yang diberikan kepada Anda',
        total: 'Total Tugas',
        donat: ['Tugas per Status', 'Per status'],
        tabel: ['Tugas Saya', kolom(['tenggat', 'Tenggat'], ['kategori', 'Kategori'], ['lokasi', 'Lokasi'])],
        kinerja: 'Kinerja Saya',
        waktu: 'Rata-rata Waktu Penanganan',
        satuan: 'Tugas',
        tepat: 'Tepat Waktu',
    },
    Pimpinan: {
        uraian: 'Berikut ringkasan kinerja layanan pengaduan seluruh instansi',
        donat: ['Pengaduan per OPD', 'Per OPD'],
        tabel: ['Kinerja Instansi', KOLOM_INSTANSI, '/statistik'],
        kinerja: 'Kinerja Penanganan',
        saring: 'Seluruh OPD',
        waktu: 'Rata-rata Waktu Tindak Lanjut',
        satuan: 'Laporan',
        tepat: 'Sesuai Tenggat',
    },
};

const persenBulan = (b) => (b.total ? (b.selesai / b.total) * 100 : null);
const desimal = (n) => n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function DashboardStaf({ ringkasan, statistik, terbaru, tren, terlambat, kinerja, filter, pilihan, instansi }) {
    const { user } = usePage().props.auth;
    const peran = PERAN[user.peran];
    const [lalu, kini] = tren.slice(-2);
    const periode = filter.dari || filter.sampai;
    const selisih = (key) => (!periode && lalu[key] ? Math.round(((kini[key] - lalu[key]) / lalu[key]) * 100) : null);
    const lajuSelesai = persenBulan(lalu) != null && persenBulan(kini) != null && !periode
        ? Math.round((persenBulan(kini) - persenBulan(lalu)) * 10) / 10
        : null;
    const nilai = { ...ringkasan, terlambat };
    const saring = (ubah) => router.get('/dashboard', Object.fromEntries(Object.entries({ ...filter, ...ubah }).filter(([, v]) => v)), { preserveScroll: true });
    const gaya = 'rounded-lg border-0 bg-transparent p-1 text-sm text-primary focus:ring-accent';
    const kartu = [
        { key: 'total', label: peran.total ?? 'Total Pengaduan', icon: MessageSquare, warna: 'biru' },
        { key: 'selesai', label: 'Selesai', icon: CheckCircle2, warna: 'hijau' },
        { key: 'proses', label: 'Dalam Proses', icon: Clock, warna: 'oranye' },
        { key: 'terlambat', label: 'Terlambat', icon: AlertCircle, warna: 'merah' },
    ];
    const rincian = [
        [peran.waktu, kinerja.hari == null ? '-' : `${desimal(kinerja.hari)} Hari`],
        ['Terlambat', `${kinerja.terlambat} ${peran.satuan}`, kinerja.terlambat ? 'merah' : 'hijau'],
        user.peran === 'Pimpinan'
            ? ['Indeks Kepuasan', kinerja.kepuasan ? `${desimal(kinerja.kepuasan)} / 5` : '-', 'hijau']
            : [peran.tepat, kinerja.sesuaiTenggat == null ? '-' : `${desimal(kinerja.sesuaiTenggat)}%`, 'hijau'],
    ];

    return (
        <AppLayout
            title={`Selamat Datang, ${user.nama}!`}
            subtitle={peran.uraian}
            action={(
                <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-sm text-primary shadow-sm transition hover:shadow-md">
                    Periode:
                    <input type="date" aria-label="Dari tanggal" value={filter.dari ?? ''} onChange={(e) => saring({ dari: e.target.value })} className={gaya} />
                    –
                    <input type="date" aria-label="Sampai tanggal" value={filter.sampai ?? ''} onChange={(e) => saring({ sampai: e.target.value })} className={gaya} />
                    {periode && <button type="button" className="aksi-teks px-1 text-accent" onClick={() => saring({ dari: '', sampai: '' })}>Reset</button>}
                </div>
            )}
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kartu.map(({ key, ...k }) => <StatCard key={key} {...k} value={nilai[key]} selisih={selisih(key)} />)}
            </div>
            <div className="grid items-start gap-4 xl:grid-cols-3">
                <Card title="Tren 6 Bulan Terakhir" className="xl:col-span-2">
                    <LineChart data={tren} series={GARIS} />
                </Card>
                <Card title={peran.donat[0]}>
                    <DonutChart data={statistik[peran.donat[1]]} />
                </Card>
                <Card
                    title={peran.tabel[0]}
                    className="xl:col-span-2"
                    action={<Button href={peran.tabel[2] ?? '/pengaduan'} variant="soft" small className="!bg-blue-50">Lihat Semua →</Button>}
                >
                    <DataTable nomor columns={peran.tabel[1]} rows={user.peran === 'Pimpinan' ? instansi : terbaru} />
                </Card>
                <KinerjaCard
                    title={peran.kinerja}
                    persen={kinerja.persen}
                    selisih={lajuSelesai}
                    rincian={rincian}
                    action={peran.saring && (
                        <select aria-label={peran.saring} value={filter.saring ?? ''} onChange={(e) => saring({ saring: e.target.value })} className="max-w-40 rounded-xl border-slate-200 text-sm text-primary shadow-sm transition hover:border-accent focus:ring-accent">
                            <option value="">{peran.saring}</option>
                            {pilihan.map(([id, nama]) => <option key={id} value={id}>{nama}</option>)}
                        </select>
                    )}
                />
            </div>
        </AppLayout>
    );
}

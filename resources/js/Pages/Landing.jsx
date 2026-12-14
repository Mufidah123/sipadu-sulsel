import { Head, Link } from '@inertiajs/react';
import { FilePlus2, Search, ShieldCheck } from 'lucide-react';
import Card from '../Components/Card';

const LANGKAH = [
    [FilePlus2, 'Buat pengaduan', 'Tulis masalah, pilih kategori dan lokasi.'],
    [ShieldCheck, 'Diverifikasi OPD', 'OPD terkait memeriksa dan menugaskan petugas.'],
    [Search, 'Pantau sampai selesai', 'Lacak status memakai nomor tiket.'],
];

export default function Landing() {
    return (
        <div className="min-h-screen bg-blue-50">
            <Head title="Layanan Pengaduan" />
            <header className="bg-[#183a63] px-6 py-16 text-white">
                <div className="mx-auto max-w-4xl">
                    <p className="font-bold text-teal-300">SIPADU Sulsel</p>
                    <h1 className="mt-2 max-w-xl text-4xl font-bold">Sampaikan pengaduan layanan publik Anda</h1>
                    <div className="mt-8 flex gap-3 text-sm font-semibold">
                        <Link href="/register" className="rounded-lg bg-teal-500 px-5 py-3">Daftar</Link>
                        <Link href="/login" className="rounded-lg bg-white px-5 py-3 text-[#183a63]">Masuk</Link>
                    </div>
                </div>
            </header>
            <main className="mx-auto grid max-w-4xl gap-4 p-6 sm:grid-cols-3">
                {LANGKAH.map(([Icon, judul, isi]) => (
                    <Card key={judul}>
                        <Icon className="mb-3 text-teal-600" />
                        <h2 className="font-semibold text-slate-800">{judul}</h2>
                        <p className="mt-1 text-sm text-slate-600">{isi}</p>
                    </Card>
                ))}
            </main>
        </div>
    );
}

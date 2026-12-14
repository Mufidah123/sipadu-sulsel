import { Head } from '@inertiajs/react';
import Button from '../Components/Button';
import Card from '../Components/Card';

const PESAN = {
    403: ['Akses ditolak', 'Anda tidak memiliki izin untuk membuka halaman ini.'],
    404: ['Halaman tidak ditemukan', 'Alamatnya salah atau datanya sudah tidak ada.'],
    419: ['Sesi habis', 'Halaman sudah terlalu lama terbuka sehingga sesi Anda berakhir. Muat ulang halaman, lalu coba lagi.'],
    500: ['Terjadi kesalahan', 'Ada gangguan di server. Coba beberapa saat lagi.'],
    503: ['Sedang pemeliharaan', 'Layanan akan segera kembali.'],
};

export default function Error({ status }) {
    const [judul, isi] = PESAN[status] ?? PESAN[500];

    return (
        <main className="grid min-h-screen place-items-center bg-gradient-to-b from-blue-100 to-canvas p-4 text-center">
            <Head title={judul} />
            <Card className="w-full max-w-md !p-10 shadow-lg">
                <img src="/images/sipadu-sulsel_logo.png" alt="Logo SIPADU" className="mx-auto h-20 w-20 object-contain" />
                <p className="mt-4 text-6xl font-bold text-accent">{status}</p>
                <h1 className="mt-2 text-2xl font-bold text-primary">{judul}</h1>
                <p className="mt-2 text-sm text-neutral">{isi}</p>
                <div className="mt-8 flex justify-center gap-3">
                    <Button type="button" variant="outline" onClick={() => window.location.reload()}>Muat ulang</Button>
                    <Button href="/dashboard">Ke beranda</Button>
                </div>
            </Card>
        </main>
    );
}

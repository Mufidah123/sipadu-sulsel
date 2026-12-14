import { Head, Link } from '@inertiajs/react';
import { BookOpen, Check, FileText, HeartPulse, Leaf, Lightbulb, Lock, MapPin, MessageSquare, Search, Share2, UserRound } from 'lucide-react';
import Brand from '../Components/Brand';

const PRIVASI = [[Lock, 'Privasi identitas pelapor'], [Search, 'Status penanganan dapat dipantau'], [MessageSquare, 'Riwayat komunikasi tersimpan']];
const LANGKAH = [
    [FileText, '1. Kirim laporan', 'Isi kronologi dan bukti pendukung yang relevan.'],
    [UserRound, '2. Verifikasi instansi', 'Petugas memeriksa dan meneruskan laporan.'],
    [Search, '3. Pantau tindak lanjut', 'Lihat pembaruan hingga laporan selesai.'],
];
const KATEGORI = [[MapPin, 'Jalan & Jembatan'], [Share2, 'Drainase'], [Lightbulb, 'Penerangan'], [HeartPulse, 'Kesehatan'], [Leaf, 'Lingkungan'], [BookOpen, 'Pendidikan']];
const ALASAN = [
    [Lock, 'Identitas terlindungi', 'Data pelapor hanya dilihat Anda dan petugas berwenang.'],
    [Search, 'Mudah dipantau', 'Lihat tahapan penanganan secara kronologis.'],
    [MessageSquare, 'Bisa ajukan keberatan', 'Sampaikan jika hasil penanganan belum sesuai.'],
];
const TANYA = [
    ['Bagaimana cara membuat pengaduan?', 'Daftar atau masuk, lalu isi judul, kategori, lokasi, dan kronologi.'],
    ['Apakah identitas saya aman?', 'Isi pengaduan hanya dapat dilihat Anda dan petugas berwenang.'],
    ['Bagaimana memantau laporan saya?', 'Buka menu Lacak Pengaduan dan masukkan nomor tiket.'],
    ['Bagaimana jika hasilnya belum sesuai?', 'Ajukan keberatan dari menu Ajukan Keberatan.'],
];
const CTA = 'rounded-xl px-5 py-3 text-sm font-semibold';

function Section({ id, title, className = '', children }) {
    return (
        <section id={id} className={`px-6 py-14 ${className}`}>
            <div className="mx-auto max-w-6xl">
                <h2 className="mb-8 text-center text-3xl font-bold text-primary">{title}</h2>
                {children}
            </div>
        </section>
    );
}

function Fitur({ items }) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            {items.map(([Icon, judul, isi]) => (
                <div key={judul} className="rounded-2xl bg-white p-6 shadow-md">
                    <Icon className="mb-4 text-accent" />
                    <h3 className="font-semibold text-primary">{judul}</h3>
                    <p className="mt-1 text-sm text-neutral">{isi}</p>
                </div>
            ))}
        </div>
    );
}

export default function Landing() {
    return (
        <div className="bg-canvas">
            <Head title="Layanan Pengaduan" />
            <header className="flex flex-wrap items-center justify-between gap-3 bg-white px-6 py-3 text-primary">
                <Brand />
                <nav className="hidden gap-8 text-sm md:flex">
                    <a href="#alur">Alur Pengaduan</a>
                    <a href="#bantuan">Bantuan</a>
                </nav>
                <div className="flex gap-2">
                    <Link href="/login" className={`${CTA} border`}>Masuk</Link>
                    <Link href="/register" className={`${CTA} bg-accent text-white`}>Daftar</Link>
                </div>
            </header>
            <section className="bg-blue-50 px-6 py-14">
                <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
                    <div>
                        <h1 className="text-4xl font-bold leading-tight text-primary sm:text-5xl">Suara Anda,<br />Perubahan untuk<br /><span className="text-accent">Sulawesi Selatan.</span></h1>
                        <p className="my-6 text-neutral">Sampaikan laporan layanan publik secara aman, transparan, dan terpantau.</p>
                        <div className="flex gap-3">
                            <Link href="/register" className={`${CTA} bg-accent text-white`}>Buat Pengaduan</Link>
                            <a href="#alur" className={`${CTA} bg-white text-primary`}>Pelajari Alur</a>
                        </div>
                    </div>
                    <div className="rounded-2xl bg-white p-6 shadow-lg">
                        <h2 className="mb-4 text-lg font-bold text-primary">Satu kanal untuk aspirasi warga</h2>
                        {PRIVASI.map(([Icon, teks]) => (
                            <p key={teks} className="mt-3 flex items-center gap-3 rounded-xl bg-canvas p-4 text-sm font-semibold text-primary">
                                <Icon size={18} /> <span className="mr-auto">{teks}</span> <Check size={16} className="text-accent" />
                            </p>
                        ))}
                    </div>
                </div>
            </section>
            <Section id="alur" title="Cara kerja layanan"><Fitur items={LANGKAH} /></Section>
            <Section title="Apa yang bisa dilaporkan?" className="bg-white">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {KATEGORI.map(([Icon, nama]) => (
                        <div key={nama} className="grid justify-items-center gap-3 rounded-2xl bg-canvas p-6 text-center text-sm font-semibold text-primary">
                            <Icon className="text-accent" /> {nama}
                        </div>
                    ))}
                </div>
            </Section>
            <Section title="Mengapa melapor lewat SIPADU?" className="bg-blue-50"><Fitur items={ALASAN} /></Section>
            <Section id="bantuan" title="Pertanyaan yang sering diajukan">
                <div className="mx-auto max-w-3xl space-y-3">
                    {TANYA.map(([q, a]) => (
                        <div key={q} className="rounded-xl bg-white p-4">
                            <h3 className="text-sm font-semibold text-primary">{q}</h3>
                            <p className="mt-1 text-sm text-neutral">{a}</p>
                        </div>
                    ))}
                </div>
            </Section>
            <div className="mx-6 my-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-accent p-10 text-white">
                <h2 className="text-2xl font-bold">Punya keluhan layanan publik?</h2>
                <Link href="/register" className={`${CTA} bg-white text-primary`}>Buat Pengaduan</Link>
            </div>
            <footer className="space-y-4 bg-primary px-6 py-10 text-white">
                <Brand />
                <p className="text-sm text-blue-100">bantuan@sipadu.example · Makassar, Sulawesi Selatan · Senin–Jumat, jam kerja</p>
                <p className="text-xs text-blue-200">© 2026 SIPADU Pengaduan Sulsel</p>
            </footer>
        </div>
    );
}

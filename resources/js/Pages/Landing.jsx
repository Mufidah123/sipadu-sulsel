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
const CTA = 'btn px-5 py-3';

function Section({ id, title, className = '', children }) {
    return (
        <section id={id} className={`px-6 py-14 ${className}`}>
            <div className="max-w-6xl mx-auto">
                <h2 className="mb-8 text-3xl font-bold text-center text-primary">{title}</h2>
                {children}
            </div>
        </section>
    );
}

function Fitur({ items }) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            {items.map(([Icon, judul, isi]) => (
                <div key={judul} className="p-6 bg-white shadow-md rounded-2xl">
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
            <header className="sticky top-0 flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-white text-primary">
                <Brand />
                <nav className="hidden gap-8 text-sm md:flex">
                    <a href="#alur" className="transition hover:text-accent">Alur Pengaduan</a>
                    <a href="#bantuan" className="transition hover:text-accent">Bantuan</a>
                </nav>
                <div className="flex gap-2">
                    <Link href="/login" className={`${CTA} btn-outline`}>Masuk</Link>
                    <Link href="/register" className={`${CTA} btn-accent`}>Daftar</Link>
                </div>
            </header>
            <section className="px-6 bg-blue-50 py-14">
                <div className="grid items-center max-w-6xl gap-8 mx-auto lg:grid-cols-2">
                    <div>
                        <h1 className="text-4xl font-bold leading-tight text-primary sm:text-5xl">Suara Anda,<br />Perubahan untuk<br /><span className="text-accent">Sulawesi Selatan.</span></h1>
                        <p className="my-6 text-neutral">Sampaikan laporan layanan publik secara aman, transparan, dan terpantau.</p>
                        <div className="flex gap-3">
                            <Link href="/register" className={`${CTA} btn-accent`}>Buat Pengaduan</Link>
                            <a href="#alur" className={`${CTA} btn-soft`}>Pelajari Alur</a>
                        </div>
                    </div>
                    <div className="p-6 bg-white shadow-lg rounded-2xl">
                        <h2 className="mb-4 text-lg font-bold text-primary">Satu kanal untuk aspirasi warga</h2>
                        {PRIVASI.map(([Icon, teks]) => (
                            <p key={teks} className="flex items-center gap-3 p-4 mt-3 text-sm font-semibold rounded-xl bg-canvas text-primary">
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
                        <div key={nama} className="grid gap-3 p-6 text-sm font-semibold text-center justify-items-center rounded-2xl bg-canvas text-primary">
                            <Icon className="text-accent" /> {nama}
                        </div>
                    ))}
                </div>
            </Section>
            <Section title="Mengapa melapor lewat SIPADU?" className="bg-blue-50"><Fitur items={ALASAN} /></Section>
            <Section id="bantuan" title="Pertanyaan yang sering diajukan">
                <div className="max-w-3xl mx-auto space-y-3">
                    {TANYA.map(([q, a]) => (
                        <div key={q} className="p-4 bg-white rounded-xl">
                            <h3 className="text-sm font-semibold text-primary">{q}</h3>
                            <p className="mt-1 text-sm text-neutral">{a}</p>
                        </div>
                    ))}
                </div>
            </Section>
            <div className="flex flex-wrap items-center justify-between gap-4 p-10 mx-6 my-10 text-white rounded-3xl bg-accent">
                <h2 className="text-2xl font-bold">Punya keluhan layanan publik?</h2>
                <Link href="/register" className={`${CTA} btn-soft`}>Buat Pengaduan</Link>
            </div>
            <footer className="px-6 py-10 space-y-4 text-white bg-primary">
                <Brand />
                <p className="text-sm text-blue-100">bantuan@sipadu.example · Makassar, Sulawesi Selatan · Senin–Jumat, jam kerja</p>
                <p className="text-xs text-blue-200">© 2026 SIPADU SULSEL</p>
            </footer>
        </div>
    );
}

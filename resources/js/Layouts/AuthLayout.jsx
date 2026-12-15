import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, FileText, Lock, Search } from 'lucide-react';
import Brand from '../Components/Brand';

const FITUR = [
    [Lock, 'Privat', 'Identitas pelapor terlindungi'],
    [FileText, 'Terarah', 'Diteruskan ke instansi berwenang'],
    [Search, 'Terpantau', 'Status dapat dilihat kapan saja'],
];
const TAB = [['/login', 'Masuk'], ['/register', 'Daftar akun']];

export default function AuthLayout({ title, subtitle, url, children }) {
    return (
        <div className="grid min-h-screen bg-canvas lg:grid-cols-[45%_1fr]">
            <Head title={title} />
            <aside className="relative flex-col hidden p-16 overflow-hidden text-white bg-primary lg:flex">
                <div className="absolute rounded-full -right-24 -top-32 h-96 w-96 bg-white/5" />
                <div className="absolute rounded-full -bottom-32 -left-36 h-96 w-96 bg-accent/20" />
                <Link href="/" className="relative z-10 transition w-fit hover:opacity-90">
                    <Brand />
                </Link>
                <div className="relative max-w-lg my-auto">
                    <h2 className="text-4xl font-bold">Layanan Pengaduan Masyarakat Sulawesi Selatan</h2>
                    <p className="mt-5 text-blue-100">Sampaikan aspirasi dan pantau tindak lanjut layanan publik dalam satu portal.</p>
                    <ul className="mt-12 space-y-4">
                        {FITUR.map(([Icon, judul, isi]) => (
                            <li key={judul} className="flex items-center gap-4 p-3 rounded-xl bg-white/10">
                                <span className="grid w-10 h-10 rounded-full place-items-center bg-accent"><Icon size={18} /></span>
                                <span className="text-sm"><b className="block">{judul}</b><span className="text-xs text-blue-100">{isi}</span></span>
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>
            <main className="flex flex-col items-center justify-center gap-3 p-4">
                <Link href="/" className="flex items-center self-start gap-2 px-4 py-2 text-sm font-semibold bg-white shadow-sm rounded-xl text-primary active:scale-95 lg:hidden">
                    <ArrowLeft size={16} /> Kembali ke beranda
                </Link>
                <div className="w-full max-w-lg p-8 bg-white shadow-lg rounded-3xl sm:p-12">
                    <h1 className="text-3xl font-bold text-primary">{title}</h1>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                    <nav className="grid grid-cols-2 p-1 my-6 text-sm font-semibold text-center rounded-xl bg-slate-100">
                        {TAB.map(([href, label]) => (
                            <Link key={href} href={href} className={`rounded-lg py-2.5 transition duration-200 active:scale-95 ${href === url ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:bg-white/60 hover:text-primary'}`}>
                                {label}
                            </Link>
                        ))}
                    </nav>
                    {children}
                </div>
            </main>
        </div>
    );
}

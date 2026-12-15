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
            <aside className="relative hidden flex-col overflow-hidden bg-primary p-16 text-white lg:flex">
                <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/5" />
                <div className="absolute -bottom-32 -left-36 h-96 w-96 rounded-full bg-accent/20" />
                <Brand />
                <div className="relative my-auto max-w-lg">
                    <h2 className="text-4xl font-bold">Layanan Pengaduan Masyarakat Sulawesi Selatan</h2>
                    <p className="mt-5 text-blue-100">Sampaikan aspirasi dan pantau tindak lanjut layanan publik dalam satu portal.</p>
                    <ul className="mt-12 space-y-4">
                        {FITUR.map(([Icon, judul, isi]) => (
                            <li key={judul} className="flex items-center gap-4 rounded-xl bg-white/10 p-3">
                                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent"><Icon size={18} /></span>
                                <span className="text-sm"><b className="block">{judul}</b><span className="text-xs text-blue-100">{isi}</span></span>
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>
            <main className="flex flex-col items-center justify-center gap-3 p-4">
                {/* panel kiri tersembunyi di layar kecil, jadi sediakan jalan kembali */}
                <Link href="/" className="flex items-center gap-2 self-start rounded-xl bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm active:scale-95 lg:hidden">
                    <ArrowLeft size={16} /> Kembali ke beranda
                </Link>
                <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-lg sm:p-12">
                    <h1 className="text-3xl font-bold text-primary">{title}</h1>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                    <nav className="my-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-center text-sm font-semibold">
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

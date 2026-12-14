import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Menu, Search } from 'lucide-react';
import Avatar from './Avatar';

export default function Navbar({ user, onMenu }) {
    const { belumDibaca } = usePage().props;

    const cari = (e) => {
        e.preventDefault();
        router.get('/pengaduan', { cari: e.target.cari.value });
    };

    return (
        <header className="flex items-center gap-3">
            <button type="button" onClick={onMenu} className="rounded-lg bg-white p-2 lg:hidden" aria-label="Buka menu">
                <Menu size={20} />
            </button>
            <form onSubmit={cari} className="relative mr-auto min-w-0 max-w-md flex-1">
                <Search size={18} className="absolute left-4 top-3 text-slate-500" />
                <input name="cari" aria-label="Cari pengaduan" placeholder="Cari pengaduan atau nomor tiket" className="w-full rounded-full border-0 bg-white py-2.5 pl-11 text-sm shadow-sm" />
            </form>
            <Link href="/notifikasi" className="relative rounded-full bg-white p-2.5 shadow-sm" aria-label="Notifikasi">
                <Bell size={20} />
                {belumDibaca > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">{belumDibaca}</span>
                )}
            </Link>
            <Link href="/profil" className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 shadow-sm">
                <Avatar nama={user.nama} />
                <span className="hidden text-sm sm:block">
                    <span className="block font-semibold text-slate-800">{user.nama}</span>
                    <span className="block text-xs text-slate-500">{user.peran}</span>
                </span>
            </Link>
        </header>
    );
}

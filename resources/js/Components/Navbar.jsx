import { Link } from '@inertiajs/react';
import { Bell, Menu } from 'lucide-react';
import Avatar from './Avatar';

export default function Navbar({ user, onMenu }) {
    return (
        <header className="flex items-center justify-end gap-3">
            <button type="button" onClick={onMenu} className="mr-auto rounded-lg bg-white p-2 lg:hidden" aria-label="Buka menu">
                <Menu size={20} />
            </button>
            <Link href="/notifikasi" className="rounded-full bg-white p-2.5 shadow-sm" aria-label="Notifikasi">
                <Bell size={20} />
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

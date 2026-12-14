import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Menu, Search } from 'lucide-react';
import { useEffect, useRef } from 'react';
import ProfileMenu from './ProfileMenu';

export default function Navbar({ user, onMenu }) {
    const { belumDibaca } = usePage().props;
    const kolom = useRef(null);

    // pintasan Ctrl + K memfokuskan kolom pencarian
    useEffect(() => {
        const tekan = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                kolom.current?.focus();
            }
        };
        document.addEventListener('keydown', tekan);

        return () => document.removeEventListener('keydown', tekan);
    }, []);

    const cari = (e) => {
        e.preventDefault();
        router.get('/pengaduan', { cari: e.target.cari.value });
    };

    return (
        <header className="flex items-center gap-3">
            <button type="button" onClick={onMenu} className="btn-ikon lg:hidden" aria-label="Buka menu">
                <Menu size={20} />
            </button>
            <form onSubmit={cari} className="relative mr-auto min-w-0 max-w-xl flex-1">
                <Search size={18} className="absolute left-4 top-3.5 text-primary" />
                <input ref={kolom} name="cari" aria-label="Cari pengaduan" placeholder="Cari pengaduan, OPD, atau kata kunci..." className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-20 text-sm shadow-sm transition focus:shadow-md focus:ring-accent" />
                <kbd className="pointer-events-none absolute right-4 top-3 hidden rounded-md bg-canvas px-2 py-0.5 text-xs text-neutral sm:block">Ctrl + K</kbd>
            </form>
            <Link href="/notifikasi" className="btn-ikon" aria-label="Notifikasi">
                <Bell size={20} />
                {belumDibaca > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-bold text-white">{belumDibaca}</span>
                )}
            </Link>
            <ProfileMenu user={user} />
        </header>
    );
}

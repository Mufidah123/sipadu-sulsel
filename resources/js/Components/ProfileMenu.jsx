import { Link } from '@inertiajs/react';
import { ChevronDown, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar';
import LogoutButton from './LogoutButton';

const BARIS = 'menu-baris px-4 py-2.5 hover:bg-blue-50 hover:translate-x-1';

/** Dropdown profil: terbuka saat kursor masuk, juga bisa lewat klik atau keyboard. */
export default function ProfileMenu({ user }) {
    const [buka, setBuka] = useState(false);
    const wadah = useRef(null);
    const tunda = useRef(null);

    const tampil = () => { clearTimeout(tunda.current); setBuka(true); };
    // jeda singkat agar menu tidak menutup saat kursor melewati celah antara tombol dan menu
    const sembunyi = () => { tunda.current = setTimeout(() => setBuka(false), 150); };

    useEffect(() => {
        // klik di dalam modal konfirmasi tidak menutup menu (menu memuat modalnya)
        const luar = (e) => !wadah.current?.contains(e.target) && !e.target.closest('dialog') && setBuka(false);
        const esc = (e) => e.key === 'Escape' && setBuka(false);
        document.addEventListener('mousedown', luar);
        document.addEventListener('keydown', esc);

        return () => {
            document.removeEventListener('mousedown', luar);
            document.removeEventListener('keydown', esc);
            clearTimeout(tunda.current);
        };
    }, []);

    return (
        <div ref={wadah} className="relative" onMouseEnter={tampil} onMouseLeave={sembunyi}>
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={buka}
                onClick={tampil}
                className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white px-3 py-2 text-left shadow-sm transition duration-200 hover:bg-blue-50 hover:shadow-md active:scale-95"
            >
                <Avatar />
                <span className="hidden text-sm sm:block">
                    <span className="block font-semibold text-primary">{user.nama}</span>
                    <span className="block text-xs text-neutral">{user.peran}</span>
                </span>
                <ChevronDown size={16} className={`text-primary transition duration-200 ${buka ? 'rotate-180' : ''}`} />
            </button>
            <div className={`absolute right-0 top-full z-20 w-52 pt-2 transition duration-150 ${buka ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'}`}>
                <div role="menu" className="overflow-hidden rounded-2xl bg-white py-1 text-primary shadow-xl ring-1 ring-slate-100">
                    <Link role="menuitem" href="/profil" onClick={() => setBuka(false)} className={BARIS}><UserRound size={16} /> Profil Saya</Link>
                    <LogoutButton role="menuitem" className={`${BARIS} !text-danger hover:!bg-red-50`} />
                </div>
            </div>
        </div>
    );
}

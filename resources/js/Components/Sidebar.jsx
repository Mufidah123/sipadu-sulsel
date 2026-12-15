import { Link, usePage } from '@inertiajs/react';
import { HelpCircle } from 'lucide-react';
import Brand from './Brand';
import LogoutButton from './LogoutButton';

const BARIS = 'menu-baris rounded-l-full py-3 pl-4';
const HOVER = 'hover:bg-white/15 hover:translate-x-1 active:bg-white/25';

export default function Sidebar({ items, open, onClose }) {
    const { url } = usePage();
    // hanya satu menu aktif: yang alamatnya paling cocok (terpanjang)
    const path = url.split('?')[0];
    const aktif = items
        .filter((i) => path === i.href || path.startsWith(`${i.href}/`))
        .sort((a, b) => b.href.length - a.href.length)[0]?.href;

    return (
        <>
            {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={onClose} />}
            <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-primary py-5 pl-3 text-white lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
                <div className="px-2 mb-8">
                    <Brand />
                </div>
                <nav className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto">
                    {items.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`${BARIS} ${href === aktif ? 'bg-white text-primary shadow-md' : HOVER}`}
                        >
                            <Icon size={18} /> {label}
                        </Link>
                    ))}
                </nav>
                <Link href="/bantuan" className={`${BARIS} ${url.startsWith('/bantuan') ? 'bg-white text-primary shadow-md' : HOVER}`}>
                    <HelpCircle size={18} /> Pusat Bantuan
                </Link>
                <LogoutButton className={`${BARIS} ${HOVER}`} size={18} />
            </aside>
        </>
    );
}

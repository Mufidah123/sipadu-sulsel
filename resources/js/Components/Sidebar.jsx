import { Link, usePage } from '@inertiajs/react';
import { HelpCircle, LogOut } from 'lucide-react';
import Brand from './Brand';

const BARIS = 'flex w-full items-center gap-3 rounded-l-full py-3 pl-4 text-sm font-medium';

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
                <div className="mb-8 px-2">
                    <Brand />
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto">
                    {items.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`${BARIS} ${href === aktif ? 'bg-white text-primary' : 'hover:bg-white/10'}`}
                        >
                            <Icon size={18} /> {label}
                        </Link>
                    ))}
                </nav>
                <a href="/#bantuan" className={`${BARIS} hover:bg-white/10`}>
                    <HelpCircle size={18} /> Pusat Bantuan
                </a>
                <Link href="/logout" method="post" as="button" className={`${BARIS} hover:bg-white/10`}>
                    <LogOut size={18} /> Keluar
                </Link>
            </aside>
        </>
    );
}

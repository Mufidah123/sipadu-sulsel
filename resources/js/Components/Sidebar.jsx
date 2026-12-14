import { Link, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';

const BARIS = 'flex w-full items-center gap-3 rounded-l-full py-3 pl-4 text-sm font-medium';

export default function Sidebar({ items, open, onClose }) {
    const { url } = usePage();

    return (
        <>
            {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={onClose} />}
            <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-[#183a63] py-5 pl-3 text-white lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
                <div className="mb-8 px-2">
                    <p className="text-lg font-bold">SIPADU</p>
                    <p className="text-xs text-blue-200">Pengaduan Sulsel</p>
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto">
                    {items.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`${BARIS} ${url.startsWith(href) ? 'bg-white text-[#183a63]' : 'hover:bg-white/10'}`}
                        >
                            <Icon size={18} /> {label}
                        </Link>
                    ))}
                </nav>
                <Link href="/logout" method="post" as="button" className={`${BARIS} hover:bg-white/10`}>
                    <LogOut size={18} /> Logout
                </Link>
            </aside>
        </>
    );
}

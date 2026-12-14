import { Link } from '@inertiajs/react';

export default function StatusTabs({ tab, aktif = 'Semua' }) {
    return (
        <nav className="flex flex-wrap gap-3">
            {Object.entries(tab).map(([nama, jumlah]) => (
                <Link
                    key={nama}
                    href={nama === 'Semua' ? '/pengaduan' : `/pengaduan?kelompok=${nama}`}
                    className={`chip px-6 ${nama === aktif ? 'chip-on' : 'chip-off'}`}
                >
                    {nama} <span className="ml-1">{jumlah}</span>
                </Link>
            ))}
        </nav>
    );
}

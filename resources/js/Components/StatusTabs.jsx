import { Link } from '@inertiajs/react';

export default function StatusTabs({ tab, aktif = 'Semua' }) {
    return (
        <nav className="flex flex-wrap gap-3">
            {Object.entries(tab).map(([nama, jumlah]) => (
                <Link
                    key={nama}
                    href={nama === 'Semua' ? '/pengaduan' : `/pengaduan?kelompok=${nama}`}
                    className={`rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm ${nama === aktif ? 'bg-primary text-white' : 'bg-white text-secondary'}`}
                >
                    {nama} <span className="ml-1">{jumlah}</span>
                </Link>
            ))}
        </nav>
    );
}

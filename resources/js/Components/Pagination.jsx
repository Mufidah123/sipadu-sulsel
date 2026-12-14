import { Link } from '@inertiajs/react';

export default function Pagination({ data }) {
    return (
        <nav className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-neutral">
            <span>Menampilkan {data.data.length} dari {data.total} data</span>
            <span className="flex flex-wrap gap-2">
                {data.links.map((l, i) => {
                    const teks = i === 0 ? '‹' : i === data.links.length - 1 ? '›' : l.label;
                    const gaya = `grid h-9 min-w-9 place-items-center rounded-lg border px-2 font-semibold ${l.active ? 'bg-primary text-white' : 'text-primary'}`;

                    return l.url ? (
                        <Link key={i} href={l.url} preserveScroll className={gaya}>{teks}</Link>
                    ) : (
                        <span key={i} className={`${gaya} opacity-40`}>{teks}</span>
                    );
                })}
            </span>
        </nav>
    );
}

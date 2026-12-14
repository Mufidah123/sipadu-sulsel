import { Link } from '@inertiajs/react';

export default function Pagination({ data }) {
    const tombol = (url, teks) => url && <Link href={url} preserveScroll className="rounded-lg border px-3 py-1.5 font-semibold text-primary">{teks}</Link>;

    return (
        <nav className="mt-4 flex items-center justify-between text-sm text-neutral">
            <span>Halaman {data.current_page} dari {data.last_page} ({data.total} data)</span>
            <span className="flex gap-2">
                {tombol(data.prev_page_url, 'Sebelumnya')}
                {tombol(data.next_page_url, 'Berikutnya')}
            </span>
        </nav>
    );
}

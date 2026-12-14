const WARNA = {
    Terlambat: 'bg-red-50 text-danger',
    Selesai: 'bg-teal-50 text-accent',
    Ditolak: 'bg-red-50 text-red-700',
    Dibatalkan: 'bg-slate-100 text-slate-600',
    Diproses: 'bg-amber-50 text-amber-700',
    'Menunggu Verifikasi': 'bg-amber-50 text-amber-700',
    'Perlu Perbaikan': 'bg-amber-50 text-amber-700',
};

export default function StatusBadge({ status }) {
    return (
        <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${WARNA[status] ?? 'bg-blue-50 text-blue-700'}`}>
            {status}
        </span>
    );
}

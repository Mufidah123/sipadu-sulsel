// nada tiap status: [latar, garis tepi, titik]
const NADA = {
    teal: ['bg-teal-50 text-accent', 'border-accent text-accent', 'bg-accent'],
    amber: ['bg-amber-50 text-amber-700', 'border-warning text-warning', 'bg-warning'],
    merah: ['bg-red-50 text-danger', 'border-danger text-danger', 'bg-danger'],
    abu: ['bg-slate-100 text-slate-600', 'border-slate-400 text-slate-600', 'bg-slate-500'],
    biru: ['bg-blue-50 text-blue-700', 'border-secondary text-secondary', 'bg-blue-600'],
};

const STATUS = {
    Baik: 'teal',
    Selesai: 'teal',
    Cukup: 'amber',
    Diajukan: 'amber',
    'Menunggu Verifikasi': 'amber',
    'Perlu Perbaikan': 'amber',
    'Menunggu Konfirmasi': 'amber',
    Terlambat: 'merah',
    Ditolak: 'merah',
    Dibatalkan: 'abu',
};

/** Lencana status. `garis` memakai gaya berbingkai seperti di halaman daftar. */
export default function StatusBadge({ status, garis = false }) {
    const [latar, tepi, titik] = NADA[STATUS[status] ?? 'biru'];

    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${garis ? `border bg-white ${tepi}` : latar}`}>
            {!garis && <span className={`h-1.5 w-1.5 rounded-full ${titik}`} />}
            {status}
        </span>
    );
}

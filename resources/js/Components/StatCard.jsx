import Card from './Card';

// [warna ikon, warna lingkaran dekoratif, warna selisih]
const WARNA = {
    biru: ['bg-blue-600', 'bg-blue-100', 'text-accent'],
    hijau: ['bg-accent', 'bg-teal-100', 'text-accent'],
    oranye: ['bg-amber-500', 'bg-amber-100', 'text-warning'],
    merah: ['bg-red-600', 'bg-red-100', 'text-danger'],
};

export default function StatCard({ label, value, icon: Icon, warna = 'biru', selisih }) {
    const [ikon, hias, teks] = WARNA[warna];

    return (
        <Card className="relative overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
            <span aria-hidden="true" className={`absolute -bottom-8 -right-6 h-24 w-28 rounded-full opacity-70 ${hias}`} />
            <div className="relative flex items-center gap-4">
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-white ${ikon}`}>
                    <Icon size={26} />
                </span>
                <div>
                    <p className="text-sm font-semibold text-primary">{label}</p>
                    <p className="text-4xl font-bold leading-tight text-primary">{value.toLocaleString('id-ID')}</p>
                    {selisih != null && (
                        <p className={`text-xs font-semibold ${teks}`}>
                            {selisih < 0 ? '↓' : '↑'} {Math.abs(selisih)}% dari bulan lalu
                        </p>
                    )}
                </div>
            </div>
        </Card>
    );
}

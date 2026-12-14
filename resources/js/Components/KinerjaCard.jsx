import Card from './Card';
import ProgressRing from './ProgressRing';

const TONE = { merah: 'text-danger', hijau: 'text-accent' };

/** Panel kinerja: cincin penyelesaian di kiri, rincian angka di kanan. */
export default function KinerjaCard({ title, persen, selisih, rincian, action }) {
    return (
        <Card title={title} action={action}>
            <div className="flex flex-wrap items-center justify-center gap-5">
                <div>
                    <ProgressRing persen={persen} />
                    <p className="mt-2 text-center text-sm font-bold text-primary">Tingkat Penyelesaian</p>
                    {selisih != null && (
                        <p className={`text-center text-xs font-semibold ${selisih < 0 ? 'text-danger' : 'text-accent'}`}>
                            {selisih < 0 ? '↓' : '↑'} {Math.abs(selisih).toLocaleString('id-ID')}% dari bulan lalu
                        </p>
                    )}
                </div>
                <dl className="min-w-40 flex-1 space-y-4 border-slate-200 text-sm sm:border-l sm:pl-5">
                    {rincian.map(([label, isi, tone]) => (
                        <div key={label} className="flex items-center justify-between gap-3">
                            <dt className="text-neutral">{label}</dt>
                            <dd className={`font-bold ${TONE[tone] ?? 'text-primary'}`}>{isi}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </Card>
    );
}

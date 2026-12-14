export const WARNA_GRAFIK = ['#2563eb', '#159A91', '#E8912D', '#8B7FD6', '#DC2626', '#64748b'];

const R = 58;
const KELILING = 2 * Math.PI * R;

/** Grafik donat dengan total di tengah dan legenda berisi persentase. */
export default function DonutChart({ data }) {
    const total = data.reduce((n, d) => n + Number(d.jumlah), 0);
    let mulai = 0;

    return (
        <div className="flex flex-wrap items-center gap-6">
            <div className="relative h-40 w-40 shrink-0">
                <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label="Grafik donat">
                    <circle cx="80" cy="80" r={R} fill="none" stroke="#e2e8f0" strokeWidth="24" />
                    {total > 0 && data.map((d, i) => {
                        const panjang = (Number(d.jumlah) / total) * KELILING;
                        const irisan = (
                            <circle
                                key={d.nama}
                                cx="80" cy="80" r={R} fill="none" strokeWidth="24"
                                stroke={WARNA_GRAFIK[i % WARNA_GRAFIK.length]}
                                strokeDasharray={`${panjang} ${KELILING - panjang}`}
                                strokeDashoffset={-mulai}
                            ><title>{`${d.nama}: ${d.jumlah}`}</title></circle>
                        );
                        mulai += panjang;

                        return irisan;
                    })}
                </svg>
                <div className="absolute inset-0 grid place-content-center text-center">
                    <span className="text-2xl font-bold text-primary">{total.toLocaleString('id-ID')}</span>
                    <span className="text-xs text-neutral">Total</span>
                </div>
            </div>
            <ul className="min-w-40 flex-1 space-y-2 text-sm">
                {data.map((d, i) => (
                    <li key={d.nama} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: WARNA_GRAFIK[i % WARNA_GRAFIK.length] }} />
                        <span className="flex-1 truncate text-slate-700">{d.nama}</span>
                        <b className="text-primary">{total ? Math.round((d.jumlah / total) * 100) : 0}%</b>
                    </li>
                ))}
            </ul>
        </div>
    );
}

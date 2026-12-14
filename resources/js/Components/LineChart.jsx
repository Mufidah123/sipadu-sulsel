export default function LineChart({ data, series }) {
    if (!data.length) return <p className="text-sm text-neutral">Belum ada data.</p>;

    const maks = Math.max(1, ...data.flatMap((d) => series.map((s) => Number(d[s.key]))));
    const x = (i) => (data.length === 1 ? 220 : 40 + (i * 340) / (data.length - 1));
    const y = (n) => 150 - (n / maks) * 130;

    return (
        <>
            <ul className="mb-2 flex justify-end gap-4 text-xs text-neutral">
                {series.map((s) => (
                    <li key={s.key} className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full" style={{ background: s.warna }} /> {s.label}
                    </li>
                ))}
            </ul>
            <svg viewBox="0 0 400 175" className="w-full" role="img" aria-label="Grafik tren pengaduan">
                {[0, 0.5, 1].map((f) => (
                    <g key={f}>
                        <line x1="34" x2="390" y1={y(maks * f)} y2={y(maks * f)} stroke="#e2e8f0" />
                        <text x="28" y={y(maks * f) + 3} textAnchor="end" fontSize="9" fill="#64748b">{Math.round(maks * f)}</text>
                    </g>
                ))}
                {data.map((d, i) => <text key={d.nama} x={x(i)} y="170" textAnchor="middle" fontSize="9" fill="#64748b">{d.nama}</text>)}
                {series.map((s) => (
                    <g key={s.key} fill={s.warna}>
                        <polyline fill="none" stroke={s.warna} strokeWidth="2" points={data.map((d, i) => `${x(i)},${y(d[s.key])}`).join(' ')} />
                        {data.map((d, i) => <circle key={d.nama} cx={x(i)} cy={y(d[s.key])} r="3"><title>{`${s.label} ${d.nama}: ${d[s.key]}`}</title></circle>)}
                    </g>
                ))}
            </svg>
        </>
    );
}

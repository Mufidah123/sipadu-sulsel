export default function LineChart({ data }) {
    if (!data.length) return <p className="text-sm text-slate-500">Belum ada data.</p>;

    const maks = Math.max(...data.map((d) => Number(d.jumlah)));
    const x = (i) => (data.length === 1 ? 200 : 20 + (i * 360) / (data.length - 1));
    const y = (n) => 140 - (n / maks) * 120;

    return (
        <svg viewBox="0 0 400 170" className="w-full" role="img" aria-label="Grafik pengaduan per bulan">
            <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={data.map((d, i) => `${x(i)},${y(d.jumlah)}`).join(' ')} />
            {data.map((d, i) => (
                <g key={d.nama} textAnchor="middle" fontSize="10" fill="#475569">
                    <circle cx={x(i)} cy={y(d.jumlah)} r="4" fill="#2563eb" />
                    <text x={x(i)} y={y(d.jumlah) - 8}>{d.jumlah}</text>
                    <text x={x(i)} y="162">{d.nama}</text>
                </g>
            ))}
        </svg>
    );
}

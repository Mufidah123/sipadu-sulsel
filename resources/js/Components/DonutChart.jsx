const WARNA = ['#2563eb', '#0d9488', '#f59e0b', '#8b5cf6', '#dc2626', '#64748b'];

export default function DonutChart({ data }) {
    const total = data.reduce((n, d) => n + Number(d.jumlah), 0);
    let awal = 0;
    const irisan = data.map((d, i) => {
        const akhir = awal + (d.jumlah / total) * 100;
        const teks = `${WARNA[i % WARNA.length]} ${awal}% ${akhir}%`;
        awal = akhir;
        return teks;
    });

    return (
        <div className="flex flex-wrap items-center gap-5">
            <div className="grid h-36 w-36 place-items-center rounded-full" style={{ background: total ? `conic-gradient(${irisan})` : '#e2e8f0' }}>
                <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-2xl font-bold text-slate-800">{total}</div>
            </div>
            <ul className="space-y-2 text-sm">
                {data.map((d, i) => (
                    <li key={d.nama} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: WARNA[i % WARNA.length] }} />
                        {d.nama} <b>{d.jumlah}</b>
                    </li>
                ))}
            </ul>
        </div>
    );
}

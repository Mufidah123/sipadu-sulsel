/**
 * Tabel data bersama.
 * - `nomor`: tambah kolom "No." otomatis
 * - `polos`: gaya garis tipis tanpa latar kepala tabel (daftar pengaduan)
 */
export default function DataTable({ columns, rows, empty = 'Belum ada data.', nomor = false, polos = false }) {
    const kepala = polos ? 'border-b border-slate-200 text-primary' : 'bg-blue-50 text-primary';
    const sel = polos ? 'px-3 py-4' : 'px-3 py-3.5';

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
                <thead className={kepala}>
                    <tr>
                        {nomor && <th className="rounded-l-lg px-3 py-2.5 font-semibold">No.</th>}
                        {columns.map((c) => <th key={c.key} className="px-3 py-2.5 font-semibold">{c.label}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.map((row, i) => (
                        <tr key={row.id} className="transition-colors duration-150 hover:bg-canvas">
                            {nomor && <td className={sel}>{i + 1}</td>}
                            {columns.map((c) => (
                                <td key={c.key} className={sel}>{c.render ? c.render(row) : row[c.key]}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{empty}</p>}
        </div>
    );
}

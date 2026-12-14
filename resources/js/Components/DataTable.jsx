export default function DataTable({ columns, rows, empty = 'Belum ada data.' }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-blue-50 text-primary">
                    <tr>{columns.map((c) => <th key={c.key} className="px-3 py-2">{c.label}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.map((row) => (
                        <tr key={row.id} className="hover:bg-canvas">
                            {columns.map((c) => (
                                <td key={c.key} className="px-3 py-3">{c.render ? c.render(row) : row[c.key]}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{empty}</p>}
        </div>
    );
}

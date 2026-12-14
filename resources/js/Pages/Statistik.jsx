import Card from '../Components/Card';
import AppLayout from '../Layouts/AppLayout';

export default function Statistik({ statistik }) {
    return (
        <AppLayout title="Statistik Pengaduan">
            <div className="grid gap-4 lg:grid-cols-2">
                {Object.entries(statistik).map(([judul, data]) => {
                    const maks = Math.max(1, ...data.map((d) => Number(d.jumlah)));

                    return (
                        <Card key={judul} title={judul}>
                            <ul className="space-y-3 text-sm">
                                {data.map((d) => (
                                    <li key={d.nama}>
                                        <div className="flex justify-between"><span>{d.nama}</span><b>{d.jumlah}</b></div>
                                        <div className="mt-1 h-2 rounded-full bg-blue-600" style={{ width: `${(d.jumlah / maks) * 100}%` }} />
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    );
                })}
            </div>
        </AppLayout>
    );
}

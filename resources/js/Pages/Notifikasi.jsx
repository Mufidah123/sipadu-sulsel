import { Link } from '@inertiajs/react';
import Card from '../Components/Card';
import AppLayout from '../Layouts/AppLayout';

export default function Notifikasi({ notifikasi }) {
    return (
        <AppLayout title="Notifikasi">
            <Card>
                <ul className="divide-y divide-slate-100 text-sm">
                    {notifikasi.map((n) => (
                        <li key={n.id_notifikasi} className={`py-3 ${n.sudah_dibaca ? 'text-slate-500' : 'font-semibold text-slate-800'}`}>
                            {n.id_pengaduan ? <Link href={`/pengaduan/${n.id_pengaduan}`}>{n.pesan}</Link> : n.pesan}
                        </li>
                    ))}
                </ul>
                {notifikasi.length === 0 && <p className="text-sm text-slate-500">Belum ada notifikasi.</p>}
            </Card>
        </AppLayout>
    );
}

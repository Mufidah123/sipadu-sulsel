import { usePage } from '@inertiajs/react';
import Card from '../Components/Card';
import FormCard from '../Components/FormCard';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const PUTUSAN = [
    { name: 'status', label: 'Keputusan', options: [['Diterima', 'Diterima'], ['Ditolak', 'Ditolak']] },
    { name: 'tanggapan', label: 'Tanggapan', type: 'textarea' },
];

export default function Keberatan({ keberatan, pilihan }) {
    const admin = usePage().props.auth.user.peran === 'Admin Provinsi';

    return (
        <AppLayout title="Keberatan">
            {!admin && (
                <FormCard
                    title="Ajukan keberatan"
                    url="/keberatan"
                    submit="Kirim keberatan"
                    fields={[{ name: 'id_pengaduan', label: 'Pengaduan', options: pilihan }, { name: 'alasan', label: 'Alasan', type: 'textarea' }]}
                />
            )}
            {keberatan.map((k) => (
                <Card key={k.id} title={k.nomor_tiket} action={<StatusBadge status={k.status} />}>
                    <p className="text-sm text-slate-700">{k.alasan}</p>
                    {k.tanggapan && <p className="mt-2 text-sm text-slate-500">Tanggapan: {k.tanggapan}</p>}
                    {admin && k.status === 'Diajukan' && <FormCard url={`/keberatan/${k.id}`} method="patch" fields={PUTUSAN} />}
                </Card>
            ))}
            {keberatan.length === 0 && <p className="text-sm text-slate-500">Belum ada keberatan.</p>}
        </AppLayout>
    );
}

import { usePage } from '@inertiajs/react';
import Berkas from '../Components/Berkas';
import Card from '../Components/Card';
import FormCard from '../Components/FormCard';
import StatusBadge from '../Components/StatusBadge';
import AppLayout from '../Layouts/AppLayout';

const PUTUSAN = [
    { name: 'status', label: 'Keputusan', options: [['Diterima', 'Diterima'], ['Ditolak', 'Ditolak']] },
    { name: 'tanggapan', label: 'Tanggapan', type: 'textarea' },
];

export default function Keberatan({ keberatan, pilihan, lampiran }) {
    const admin = usePage().props.auth.user.peran === 'Admin Provinsi';

    return (
        <AppLayout title="Keberatan">
            {!admin && (
                <FormCard
                    title="Ajukan keberatan"
                    url="/keberatan"
                    submit="Kirim keberatan"
                    konfirmasi={{ judul: 'Kirim keberatan?', pesan: 'Keberatan hanya bisa diajukan satu kali.' }}
                    fields={[{ name: 'id_pengaduan', label: 'Pengaduan', options: pilihan }, { name: 'alasan', label: 'Alasan', type: 'textarea' }, { name: 'berkas', label: 'Lampiran (opsional)', type: 'file' }]}
                />
            )}
            {keberatan.map((k) => (
                <Card key={k.id} title={k.nomor_tiket} action={<StatusBadge status={k.status} />}>
                    <p className="text-sm text-slate-700">{k.alasan}</p>
                    <Berkas items={lampiran.filter((l) => l.id_keberatan === k.id)} />
                    {k.tanggapan && <p className="mt-2 text-sm text-slate-500">Tanggapan: {k.tanggapan}</p>}
                    {admin && k.status === 'Diajukan' && <FormCard url={`/keberatan/${k.id}`} method="patch" fields={PUTUSAN} konfirmasi={{ judul: 'Simpan keputusan?', pesan: 'Keputusan tidak bisa diubah lagi.' }} />}
                </Card>
            ))}
            {keberatan.length === 0 && <p className="text-sm text-slate-500">Belum ada keberatan.</p>}
        </AppLayout>
    );
}

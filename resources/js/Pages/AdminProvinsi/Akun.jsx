import { router } from '@inertiajs/react';
import Card from '../../Components/Card';
import DataTable from '../../Components/DataTable';
import FormCard from '../../Components/FormCard';
import AppLayout from '../../Layouts/AppLayout';

const KOLOM = [
    { key: 'nama', label: 'Nama' },
    { key: 'email', label: 'Email' },
    { key: 'peran', label: 'Peran' },
    {
        key: 'status_aktif',
        label: 'Status',
        render: (r) => (
            <button type="button" className="font-semibold text-blue-700" onClick={() => router.patch(`/admin-provinsi/akun/${r.id}`, {}, { preserveScroll: true })}>
                {r.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
        ),
    },
];

export default function Akun({ akun, peran, instansi }) {
    const fields = [
        { name: 'nama', label: 'Nama' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'password', label: 'Kata sandi', type: 'password' },
        { name: 'peran', label: 'Peran', options: peran },
        { name: 'id_instansi', label: 'OPD (untuk Admin Instansi dan Petugas)', options: instansi },
    ];

    return (
        <AppLayout title="Manajemen Akun">
            <FormCard title="Tambah akun" url="/admin-provinsi/akun" fields={fields} />
            <Card title="Daftar akun">
                <DataTable columns={KOLOM} rows={akun} />
            </Card>
        </AppLayout>
    );
}

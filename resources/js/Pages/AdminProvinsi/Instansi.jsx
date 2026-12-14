import { router, useForm } from '@inertiajs/react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import DataTable from '../../Components/DataTable';
import FormField from '../../Components/FormField';
import AppLayout from '../../Layouts/AppLayout';

const FIELDS = { nama: 'Nama OPD', singkatan: 'Singkatan', email: 'Email', telepon: 'Telepon' };

const KOLOM = [
    { key: 'nama', label: 'Nama OPD' },
    { key: 'singkatan', label: 'Singkatan' },
    { key: 'email', label: 'Email' },
    { key: 'telepon', label: 'Telepon' },
    {
        key: 'status_aktif',
        label: 'Status',
        render: (r) => (
            <button type="button" className="font-semibold text-blue-700" onClick={() => router.patch(`/admin-provinsi/opd/${r.id}`, {}, { preserveScroll: true })}>
                {r.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
        ),
    },
];

export default function Instansi({ instansi }) {
    const form = useForm({ nama: '', singkatan: '', email: '', telepon: '' });

    const simpan = (e) => {
        e.preventDefault();
        form.post('/admin-provinsi/opd', { onSuccess: () => form.reset() });
    };

    return (
        <AppLayout title="Manajemen OPD">
            <Card title="Tambah OPD">
                <form onSubmit={simpan} className="grid items-start gap-3 sm:grid-cols-2">
                    {Object.entries(FIELDS).map(([name, label]) => <FormField key={name} name={name} label={label} form={form} />)}
                    <Button className="justify-self-start" disabled={form.processing}>Simpan OPD</Button>
                </form>
            </Card>
            <Card title="Daftar OPD">
                <DataTable columns={KOLOM} rows={instansi} />
            </Card>
        </AppLayout>
    );
}

import { useForm } from '@inertiajs/react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import DataTable from '../../Components/DataTable';
import FormField from '../../Components/FormField';
import AppLayout from '../../Layouts/AppLayout';

const KOLOM = [{ key: 'nama', label: 'Kategori' }, { key: 'deskripsi', label: 'Deskripsi' }];

export default function Kategori({ kategori }) {
    const form = useForm({ nama: '', deskripsi: '' });

    const simpan = (e) => {
        e.preventDefault();
        form.post('/admin-provinsi/kategori', { onSuccess: () => form.reset() });
    };

    return (
        <AppLayout title="Kategori Pengaduan">
            <Card title="Tambah kategori">
                <form onSubmit={simpan} className="space-y-3">
                    <FormField name="nama" label="Nama" form={form} />
                    <FormField name="deskripsi" label="Deskripsi" form={form} />
                    <Button disabled={form.processing}>Simpan kategori</Button>
                </form>
            </Card>
            <Card title="Daftar kategori">
                <DataTable columns={KOLOM} rows={kategori} />
            </Card>
        </AppLayout>
    );
}

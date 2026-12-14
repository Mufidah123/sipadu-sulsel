import { router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';
import Button from './Button';
import Card from './Card';
import DataTable from './DataTable';
import FormField from './FormField';

/** Halaman tambah, ubah, dan hapus yang dipakai OPD, Akun, dan Kategori. */
export default function MasterData({ title, url, fields, columns, rows, toggle }) {
    const kosong = Object.fromEntries(fields.map((f) => [f.name, '']));
    const form = useForm(kosong);
    const [ubah, setUbah] = useState(null);
    const { errors } = usePage().props;

    const selesai = () => {
        setUbah(null);
        form.setData(kosong);
        form.clearErrors();
    };

    const simpan = (e) => {
        e.preventDefault();
        const opsi = { preserveScroll: true, onSuccess: selesai };
        ubah ? form.put(`${url}/${ubah}`, opsi) : form.post(url, opsi);
    };

    const edit = (row) => {
        setUbah(row.id);
        form.clearErrors();
        form.setData(Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? ''])));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const hapus = (row) => window.confirm(`Hapus ${row.nama}?`) && router.delete(`${url}/${row.id}`, { preserveScroll: true });

    const aksi = {
        key: 'aksi',
        label: 'Aksi',
        render: (row) => (
            <span className="flex gap-3 font-semibold">
                <button type="button" className="text-secondary" onClick={() => edit(row)}>Ubah</button>
                {toggle && (
                    <button type="button" className="text-warning" onClick={() => router.patch(`${url}/${row.id}`, {}, { preserveScroll: true })}>
                        {row.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                )}
                <button type="button" className="text-danger" onClick={() => hapus(row)}>Hapus</button>
            </span>
        ),
    };

    return (
        <AppLayout title={title}>
            <Card title={ubah ? 'Ubah data' : 'Tambah data'}>
                <form onSubmit={simpan} className="grid items-start gap-3 sm:grid-cols-2">
                    {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                    <div className="flex gap-2 sm:col-span-2">
                        <Button disabled={form.processing}>Simpan</Button>
                        {ubah && <button type="button" className="px-3 text-sm text-neutral" onClick={selesai}>Batal</button>}
                    </div>
                </form>
            </Card>
            <Card title="Daftar">
                {errors.hapus && <p className="mb-3 text-sm text-danger">{errors.hapus}</p>}
                <DataTable columns={[...columns, aksi]} rows={rows} />
            </Card>
        </AppLayout>
    );
}

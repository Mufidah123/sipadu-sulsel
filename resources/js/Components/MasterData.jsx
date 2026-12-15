import { router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';
import Button from './Button';
import Card from './Card';
import DataTable from './DataTable';
import FormField from './FormField';
import useKonfirmasi from './Konfirmasi';

/** Halaman tambah, ubah, dan hapus yang dipakai OPD, Akun, dan Kategori. */
export default function MasterData({ title, url, fields, columns, rows, toggle, subtitle, nama }) {
    const kosong = Object.fromEntries(fields.map((f) => [f.name, '']));
    const form = useForm(kosong);
    const [ubah, setUbah] = useState(null);
    const { errors } = usePage().props;
    const [tanya, modal] = useKonfirmasi();

    const selesai = () => {
        setUbah(null);
        form.setData(kosong);
        form.clearErrors();
    };

    const simpan = (e) => {
        e.preventDefault();
        const opsi = { preserveScroll: true, onSuccess: selesai };
        if (!ubah) return form.post(url, opsi);

        tanya({ judul: 'Simpan perubahan?', pesan: `Data ${nama} akan diperbarui.`, aksi: () => form.put(`${url}/${ubah}`, opsi) });
    };

    const edit = (row) => {
        setUbah(row.id);
        form.clearErrors();
        form.setData(Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? ''])));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const hapus = (row) => tanya({
        judul: `Hapus ${nama}?`,
        pesan: `${row.nama} akan dihapus permanen.`,
        tombol: 'Hapus',
        bahaya: true,
        aksi: () => router.delete(`${url}/${row.id}`, { preserveScroll: true }),
    });

    const ubahStatus = (row) => tanya({
        judul: row.status_aktif ? 'Nonaktifkan data?' : 'Aktifkan data?',
        pesan: `Status ${row.nama} akan diubah.`,
        bahaya: row.status_aktif,
        aksi: () => router.patch(`${url}/${row.id}`, {}, { preserveScroll: true }),
    });

    const aksi = {
        key: 'aksi',
        label: 'Aksi',
        render: (row) => (
            <span className="flex gap-3 font-semibold">
                <button type="button" className="aksi-teks text-secondary" onClick={() => edit(row)}>Ubah</button>
                <button type="button" className="aksi-teks text-danger" onClick={() => hapus(row)}>Hapus</button>
            </span>
        ),
    };

    // lencana status sekaligus tombol aktif/nonaktif
    const status = {
        key: 'status_aktif',
        label: 'Status',
        render: (row) => (
            <button
                type="button"
                title="Klik untuk mengubah status"
                className={`cursor-pointer rounded-full border px-3 py-0.5 text-xs font-semibold transition duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${row.status_aktif ? 'border-accent text-accent hover:bg-teal-50' : 'border-neutral text-neutral hover:bg-slate-100'}`}
                onClick={() => ubahStatus(row)}
            >
                {row.status_aktif ? 'Aktif' : 'Nonaktif'}
            </button>
        ),
    };

    return (
        <AppLayout title={title} subtitle={subtitle}>
            <div className="grid items-start gap-4 xl:grid-cols-3">
                <Card title={`Daftar ${nama}`} className="xl:col-span-2">
                    {errors.hapus && <p className="mb-3 text-sm text-danger">{errors.hapus}</p>}
                    <DataTable columns={[...columns, ...(toggle ? [status] : []), aksi]} rows={rows} />
                </Card>
                <Card title={`${ubah ? 'Ubah' : 'Tambah'} ${nama}`}>
                    <form onSubmit={simpan} className="space-y-3">
                        {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                        <div className="flex gap-2">
                            <Button disabled={form.processing}>Simpan</Button>
                            <Button type="button" variant="outline" onClick={selesai}>Batal</Button>
                        </div>
                    </form>
                </Card>
            </div>
            {modal}
        </AppLayout>
    );
}

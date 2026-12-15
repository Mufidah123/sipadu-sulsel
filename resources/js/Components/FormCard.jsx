import { useForm } from '@inertiajs/react';
import Button from './Button';
import Card from './Card';
import FormField from './FormField';
import useKonfirmasi from './Konfirmasi';

export default function FormCard({ title, url, method = 'post', fields, initial = {}, submit = 'Simpan', konfirmasi, onSukses }) {
    const form = useForm(Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])));

    const [tanya, modal] = useKonfirmasi();

    const proses = (elemen) => {
        form[method](url, {
            preserveScroll: true,
            onSuccess: () => {
                onSukses?.();
                if (method === 'patch') return;
                form.reset();
                elemen.reset(); // menghapus nama berkas yang masih tertinggal di kolom pilih file
            },
        });
    };

    const kirim = (e) => {
        e.preventDefault();
        const elemen = e.currentTarget;
        konfirmasi ? tanya({ ...konfirmasi, aksi: () => proses(elemen) }) : proses(elemen);
    };

    return (
        <Card title={title}>
            <form onSubmit={kirim} className="space-y-3">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                <Button disabled={form.processing}>{submit}</Button>
                {form.recentlySuccessful && <span className="ml-3 text-sm text-accent">Tersimpan.</span>}
            </form>
            {modal}
        </Card>
    );
}

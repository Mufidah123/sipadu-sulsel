import { useForm } from '@inertiajs/react';
import Button from './Button';
import Card from './Card';
import FormField from './FormField';

export default function FormCard({ title, url, method = 'post', fields, initial = {}, submit = 'Simpan' }) {
    const form = useForm(Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])));

    const kirim = (e) => {
        e.preventDefault();
        const elemen = e.currentTarget;
        form[method](url, {
            preserveScroll: true,
            onSuccess: () => {
                if (method === 'patch') return;
                form.reset();
                elemen.reset(); // menghapus nama berkas yang masih tertinggal di kolom pilih file
            },
        });
    };

    return (
        <Card title={title}>
            <form onSubmit={kirim} className="space-y-3">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                <Button disabled={form.processing}>{submit}</Button>
                {form.recentlySuccessful && <span className="ml-3 text-sm text-accent">Tersimpan.</span>}
            </form>
        </Card>
    );
}

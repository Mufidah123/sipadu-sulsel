import { useForm } from '@inertiajs/react';
import Button from './Button';
import Card from './Card';
import FormField from './FormField';

export default function FormCard({ title, url, method = 'post', fields, initial = {}, submit = 'Simpan' }) {
    const form = useForm(Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])));

    const kirim = (e) => {
        e.preventDefault();
        form[method](url, { preserveScroll: true, onSuccess: () => method !== 'patch' && form.reset() });
    };

    return (
        <Card title={title}>
            <form onSubmit={kirim} className="space-y-3">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                <Button disabled={form.processing}>{submit}</Button>
                {form.recentlySuccessful && <span className="ml-3 text-sm text-teal-700">Tersimpan.</span>}
            </form>
        </Card>
    );
}

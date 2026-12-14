import { useForm } from '@inertiajs/react';
import AuthLayout from '../Layouts/AuthLayout';
import Button from './Button';
import FormField from './FormField';

export default function AuthForm({ title, subtitle, url, fields, submit }) {
    const form = useForm(Object.fromEntries(fields.map((f) => [f.name, ''])));

    const kirim = (e) => {
        e.preventDefault();
        form.post(url);
    };

    return (
        <AuthLayout title={title} subtitle={subtitle} url={url}>
            <form onSubmit={kirim} className="space-y-5">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                <Button className="w-full !bg-teal-600 py-3 hover:!bg-teal-700" disabled={form.processing}>{submit}</Button>
            </form>
        </AuthLayout>
    );
}

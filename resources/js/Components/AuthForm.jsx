import { Link, useForm } from '@inertiajs/react';
import AuthLayout from '../Layouts/AuthLayout';
import Button from './Button';
import FormField from './FormField';

export default function AuthForm({ title, url, fields, submit, footer }) {
    const form = useForm(Object.fromEntries(fields.map((f) => [f.name, ''])));

    const kirim = (e) => {
        e.preventDefault();
        form.post(url);
    };

    return (
        <AuthLayout title={title}>
            <form onSubmit={kirim} className="space-y-4">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                <Button className="w-full" disabled={form.processing}>{submit}</Button>
            </form>
            <Link href={footer.href} className="mt-4 block text-center text-sm text-blue-700">{footer.label}</Link>
        </AuthLayout>
    );
}

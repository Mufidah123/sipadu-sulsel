import { Link, useForm, usePage } from '@inertiajs/react';
import AuthLayout from '../Layouts/AuthLayout';
import Button from './Button';
import FormField from './FormField';

export default function AuthForm({ title, subtitle, url, fields, submit, initial = {}, link }) {
    const form = useForm({ ...Object.fromEntries(fields.map((f) => [f.name, ''])), ...initial });

    const { status } = usePage().props;

    const kirim = (e) => {
        e.preventDefault();
        form.post(url);
    };

    return (
        <AuthLayout title={title} subtitle={subtitle} url={url}>
            {status && <p className="mb-4 text-sm text-success">{status}</p>}
            <form onSubmit={kirim} className="space-y-5">
                {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                {link && <Link href={link[0]} className="block text-right text-xs font-semibold text-accent">{link[1]}</Link>}
                <Button className="w-full !bg-accent py-3 hover:!bg-accent" disabled={form.processing}>{submit}</Button>
            </form>
        </AuthLayout>
    );
}

import { Head } from '@inertiajs/react';
import Card from '../Components/Card';

export default function AuthLayout({ title, children }) {
    return (
        <main className="grid min-h-screen place-items-center bg-blue-50 p-4">
            <Head title={title} />
            <Card className="w-full max-w-sm">
                <p className="text-sm font-bold text-teal-700">SIPADU Sulsel</p>
                <h1 className="mb-5 text-2xl font-bold text-[#183a63]">{title}</h1>
                {children}
            </Card>
        </main>
    );
}

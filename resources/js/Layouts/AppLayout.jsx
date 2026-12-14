import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Navbar from '../Components/Navbar';
import Sidebar from '../Components/Sidebar';
import { MENU } from '../config/menu';

export default function AppLayout({ title, subtitle, children }) {
    const { user } = usePage().props.auth;
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50">
            <Head title={title} />
            <Sidebar items={MENU[user.peran] ?? []} open={open} onClose={() => setOpen(false)} />
            <main className="space-y-5 p-4 lg:ml-60 lg:p-7">
                <Navbar user={user} onMenu={() => setOpen(true)} />
                <div>
                    <h1 className="text-2xl font-bold text-[#183a63]">{title}</h1>
                    {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
                </div>
                {children}
            </main>
        </div>
    );
}

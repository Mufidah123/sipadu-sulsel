import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Navbar from '../Components/Navbar';
import Sidebar from '../Components/Sidebar';
import { MENU } from '../config/menu';

export default function AppLayout({ title, subtitle, action, children }) {
    const { user } = usePage().props.auth;
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-primary">
            <Head title={title} />
            <Sidebar items={MENU[user.peran] ?? []} open={open} onClose={() => setOpen(false)} />
            <main className="min-h-screen space-y-5 bg-gradient-to-b from-blue-100 to-canvas to-30% p-4 lg:ml-60 lg:rounded-l-[2rem] lg:p-7">
                <Navbar user={user} onMenu={() => setOpen(true)} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-primary">{title}</h1>
                    {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
                </div>
                {action}
                </div>
                {children}
            </main>
        </div>
    );
}

import { router } from '@inertiajs/react';
import Button from '../Components/Button';
import Card from '../Components/Card';
import AppLayout from '../Layouts/AppLayout';

export default function Lacak({ tiket }) {
    const cari = (e) => {
        e.preventDefault();
        router.get('/lacak', { tiket: e.target.tiket.value });
    };

    return (
        <AppLayout title="Lacak Pengaduan">
            <Card className="max-w-xl">
                <form onSubmit={cari} className="flex gap-2">
                    <input name="tiket" defaultValue={tiket} placeholder="Nomor tiket, mis. SIP-2026-0001" className="min-w-0 flex-1 rounded-lg border-slate-300 text-sm" />
                    <Button>Lacak</Button>
                </form>
                {tiket && <p className="mt-3 text-sm text-red-600">Tiket tidak ditemukan. Periksa kembali nomornya.</p>}
            </Card>
        </AppLayout>
    );
}

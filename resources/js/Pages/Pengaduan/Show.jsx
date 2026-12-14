import { useForm } from '@inertiajs/react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import FormField from '../../Components/FormField';
import StatusBadge from '../../Components/StatusBadge';
import AppLayout from '../../Layouts/AppLayout';

const LABEL = {
    distribusi: 'Teruskan ke OPD', verifikasi: 'Verifikasi', tolak: 'Tolak', tugaskan: 'Tugaskan petugas',
    proses: 'Mulai proses', laporkan: 'Laporkan selesai', konfirmasi: 'Konfirmasi selesai',
};

export default function Show({ pengaduan: p, riwayat, aksi, instansi, petugas }) {
    const form = useForm({ catatan: '', id_instansi: '', id_petugas: '' });

    const jalankan = (nama) => {
        form.transform((data) => ({ ...data, aksi: nama }));
        form.post(`/pengaduan/${p.id}/aksi`, { onSuccess: () => form.reset() });
    };

    return (
        <AppLayout title={p.judul} subtitle={p.nomor_tiket}>
            <Card title="Rincian" action={<StatusBadge status={p.status} />}>
                <p className="whitespace-pre-line text-sm text-slate-700">{p.uraian}</p>
                <p className="mt-3 text-sm text-slate-500">Kategori: {p.kategori}. OPD: {p.instansi ?? 'belum ditentukan'}. Lokasi: {p.alamat_lokasi ?? '-'}.</p>
            </Card>
            {aksi.length > 0 && (
                <Card title="Tindak lanjut">
                    <div className="space-y-3">
                        {aksi.includes('distribusi') && <FormField name="id_instansi" label="OPD tujuan" options={instansi} form={form} />}
                        {aksi.includes('tugaskan') && <FormField name="id_petugas" label="Petugas" options={petugas} form={form} />}
                        <FormField name="catatan" label="Catatan" type="textarea" form={form} />
                        <div className="flex flex-wrap gap-2">
                            {aksi.map((a) => <Button key={a} type="button" disabled={form.processing} onClick={() => jalankan(a)}>{LABEL[a]}</Button>)}
                        </div>
                    </div>
                </Card>
            )}
            <Card title="Riwayat status">
                <ol className="space-y-3 border-l-2 border-blue-100 pl-4 text-sm">
                    {riwayat.map((r) => (
                        <li key={r.id_riwayat}>
                            <p className="font-semibold text-slate-800">{r.status_baru}</p>
                            <p className="text-slate-500">{r.waktu.slice(0, 16)} {r.catatan}</p>
                        </li>
                    ))}
                </ol>
            </Card>
        </AppLayout>
    );
}

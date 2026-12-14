import { useForm } from '@inertiajs/react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import FormField from '../../Components/FormField';
import AppLayout from '../../Layouts/AppLayout';

export default function Create({ kategori, wilayah }) {
    const form = useForm({ judul: '', id_kategori: '', id_wilayah: '', alamat_lokasi: '', uraian: '', berkas: null });
    const fields = [
        { name: 'judul', label: 'Judul' },
        { name: 'id_kategori', label: 'Kategori', options: kategori },
        { name: 'id_wilayah', label: 'Kabupaten/Kota', options: wilayah },
        { name: 'alamat_lokasi', label: 'Alamat lokasi' },
        { name: 'uraian', label: 'Uraian', type: 'textarea' },
        { name: 'berkas', label: 'Lampiran (JPG, PNG, PDF, maks. 2 MB)', type: 'file' },
    ];

    const kirim = (e) => {
        e.preventDefault();
        form.post('/pengaduan', { onSuccess: () => form.reset() });
    };

    return (
        <AppLayout title="Buat Pengaduan">
            <Card className="max-w-2xl">
                <form onSubmit={kirim} className="space-y-4">
                    {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                    <Button disabled={form.processing}>Kirim pengaduan</Button>
                </form>
            </Card>
        </AppLayout>
    );
}

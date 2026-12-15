import { useForm } from '@inertiajs/react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import FormField from '../../Components/FormField';
import Peta from '../../Components/Peta';
import AppLayout from '../../Layouts/AppLayout';

export default function Create({ kategori, wilayah }) {
    const form = useForm({ judul: '', id_kategori: '', id_wilayah: '', alamat_lokasi: '', uraian: '', berkas: null, lintang: '', bujur: '' });
    const fields = [
        { name: 'judul', label: 'Judul' },
        { name: 'id_kategori', label: 'Kategori', options: kategori },
        { name: 'id_wilayah', label: 'Kabupaten/Kota', options: wilayah },
        { name: 'alamat_lokasi', label: 'Alamat lokasi' },
        { name: 'uraian', label: 'Uraian', type: 'textarea' },
        { name: 'berkas', label: 'Lampiran (JPG, PNG, PDF, foto 5 MB, PDF 10 MB)', type: 'file' },
    ];

    const kirim = (e) => {
        e.preventDefault();
        form.post('/pengaduan', { onSuccess: () => form.reset() });
    };

    const pilih = (lintang, bujur) => form.setData((d) => ({ ...d, lintang, bujur }));
    const gps = () => navigator.geolocation?.getCurrentPosition(
        (p) => pilih(p.coords.latitude.toFixed(7), p.coords.longitude.toFixed(7)),
        () => form.setError('lintang', 'Lokasi GPS tidak tersedia. Pilih titik pada peta.'),
    );

    return (
        <AppLayout title="Buat Pengaduan">
            <Card className="max-w-2xl">
                <form onSubmit={kirim} className="space-y-4">
                    {fields.map((f) => <FormField key={f.name} {...f} form={form} />)}
                    <p className="text-sm">Titik lokasi: klik peta atau gunakan GPS. {form.data.lintang && `Terpilih: ${form.data.lintang}, ${form.data.bujur}`}</p>
                    <Peta onPilih={pilih} titik={form.data.lintang ? [form.data] : []} />
                    <button type="button" onClick={gps} className="text-sm font-semibold text-primary underline">Gunakan lokasi saya</button>
                    <p className="text-sm text-red-600">{form.errors.lintang || form.errors.bujur}</p>
                    <Button disabled={form.processing}>Kirim pengaduan</Button>
                </form>
            </Card>
        </AppLayout>
    );
}

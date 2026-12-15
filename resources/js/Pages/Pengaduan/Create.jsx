import { Link, useForm } from '@inertiajs/react';
import { LocateFixed, MapPin, Send } from 'lucide-react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import FormField from '../../Components/FormField';
import Peta from '../../Components/Peta';
import AppLayout from '../../Layouts/AppLayout';

export default function Create({ kategori, wilayah }) {
    const form = useForm({
        judul: '',
        id_kategori: '',
        id_wilayah: '',
        alamat_lokasi: '',
        uraian: '',
        berkas: null,
        lintang: '',
        bujur: '',
    });

    const kirim = (e) => {
        e.preventDefault();
        form.post('/pengaduan', { onSuccess: () => form.reset() });
    };

    const pilih = (lintang, bujur) => form.setData((d) => ({ ...d, lintang, bujur }));
    const gps = () =>
        navigator.geolocation?.getCurrentPosition(
            (p) => pilih(p.coords.latitude.toFixed(7), p.coords.longitude.toFixed(7)),
            () => form.setError('lintang', 'Lokasi GPS tidak tersedia. Silakan klik titik pada peta.'),
        );

    return (
        <AppLayout title="Buat Pengaduan">
            <Card className="max-w-5xl p-6 sm:p-8">
                <div className="pb-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-primary">Formulir Pengaduan Masyarakat</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Lengkapi detail laporan, titik lokasi kejadian, dan bukti pendukung agar laporan segera ditindaklanjuti.
                    </p>
                </div>

                <form onSubmit={kirim} className="mt-6 space-y-8">
                    {/* Bagian 1: Detail Pengaduan */}
                    <section className="space-y-4">
                        <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400">
                            1. Informasi Pengaduan
                        </h3>
                        <FormField
                            name="judul"
                            label="Judul Pengaduan"
                            placeholder="Contoh: Jalan berlubang parah di Jl. Perintis Kemerdekaan"
                            form={form}
                        />
                        <div className="grid gap-4 md:grid-cols-2">
                            <FormField
                                name="id_kategori"
                                label="Kategori"
                                options={kategori}
                                form={form}
                            />
                            <FormField
                                name="id_wilayah"
                                label="Kabupaten/Kota"
                                options={wilayah}
                                form={form}
                            />
                        </div>
                        <FormField
                            name="uraian"
                            label="Uraian / Kronologi Kejadian"
                            type="textarea"
                            placeholder="Jelaskan kronologi kejadian, kondisi di lapangan, serta dampaknya bagi warga..."
                            form={form}
                        />
                    </section>

                    {/* Bagian 2: Lokasi & Peta */}
                    <section className="pt-6 space-y-4 border-t border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400">
                                    2. Lokasi Kejadian
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Klik langsung pada peta untuk menandai titik lokasi atau gunakan GPS perangkat.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={gps}
                                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold transition border rounded-xl border-primary/20 bg-blue-50/70 text-primary hover:bg-blue-100/70 active:scale-95"
                            >
                                <LocateFixed size={15} /> Gunakan lokasi saya
                            </button>
                        </div>

                        <FormField
                            name="alamat_lokasi"
                            label="Alamat Lengkap / Patokan Lokasi"
                            placeholder="Nama jalan, kelurahan/desa, atau patokan terdekat"
                            form={form}
                        />

                        <div className="overflow-hidden border rounded-2xl border-slate-200">
                            <Peta onPilih={pilih} titik={form.data.lintang ? [form.data] : []} />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            {form.data.lintang ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-lg bg-emerald-50 text-emerald-700">
                                    <MapPin size={14} /> Koordinat terpilih: {form.data.lintang}, {form.data.bujur}
                                </span>
                            ) : (
                                <span className="text-slate-400">Belum ada titik koordinat dipilih pada peta.</span>
                            )}
                            {(form.errors.lintang || form.errors.bujur) && (
                                <p className="font-medium text-red-600">{form.errors.lintang || form.errors.bujur}</p>
                            )}
                        </div>
                    </section>

                    {/* Bagian 3: Lampiran & Aksi */}
                    <section className="pt-6 space-y-4 border-t border-slate-100">
                        <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400">
                            3. Bukti Pendukung
                        </h3>
                        <FormField
                            name="berkas"
                            label="Lampiran (JPG, PNG maks. 5 MB · PDF maks. 10 MB)"
                            type="file"
                            form={form}
                        />
                    </section>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-slate-100">
                        <Link
                            href="/pengaduan"
                            className="px-5 py-2.5 text-sm font-semibold transition border rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                            Batal
                        </Link>
                        <Button
                            variant="accent"
                            className="inline-flex items-center gap-2 px-6 py-2.5"
                            disabled={form.processing}
                        >
                            <Send size={16} />
                            {form.processing ? 'Mengirim...' : 'Kirim Pengaduan'}
                        </Button>
                    </div>
                </form>
            </Card>
        </AppLayout>
    );
}
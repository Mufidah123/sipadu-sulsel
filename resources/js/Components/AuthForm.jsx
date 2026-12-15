import { Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '../Layouts/AuthLayout';
import Button from './Button';
import FormField from './FormField';

export default function AuthForm({ title, subtitle, url, fields, submit, initial = {}, link, langkahPertama = 0 }) {
    const form = useForm({ ...Object.fromEntries(fields.map((f) => [f.name, ''])), ...initial });

    const { status } = usePage().props;

    // Form dua langkah hanya di layar lebar; di HP semua kolom tampil sekaligus
    const [langkah, setLangkah] = useState(1);
    const awal = fields.slice(0, langkahPertama);
    const duaLangkah = langkahPertama > 0;

    const lanjut = () => {
        form.clearErrors();
        const salah = {};
        awal.forEach(({ name, label, type, angka, opsional }) => {
            const isi = form.data[name].trim();
            if (!isi && !opsional) salah[name] = `${label} wajib diisi.`;
            else if (name === 'nik' && isi.length !== angka) salah[name] = `NIK harus ${angka} digit angka.`;
            else if (type === 'email' && !/^\S+@\S+\.\S+$/.test(isi)) salah[name] = 'Format email tidak valid.';
        });
        Object.keys(salah).length ? form.setError(salah) : setLangkah(2);
    };

    const kirim = (e) => {
        e.preventDefault();
        if (duaLangkah && langkah === 1 && window.matchMedia('(min-width: 640px)').matches) return lanjut();

        // jika server menolak kolom di langkah pertama, kembali ke sana
        form.post(url, { onError: (errors) => awal.some((f) => errors[f.name]) && setLangkah(1) });
    };

    return (
        <AuthLayout title={title} subtitle={subtitle} url={url}>
            {status && (() => {
                // pesan mode lokal memuat tautan reset: tampilkan sebagai tautan yang bisa diklik
                const [pesan, tautan] = status.split(' Tautan: ');

                return (
                    <p className="mb-4 break-words text-sm text-success">
                        {pesan}
                        {tautan && <a href={tautan} className="mt-2 block break-all font-semibold underline">Buka tautan reset kata sandi</a>}
                    </p>
                );
            })()}
            <form onSubmit={kirim} className="space-y-5">
                {fields.map((f, i) => (
                    <div key={f.name} className={duaLangkah && (i < langkahPertama ? 1 : 2) !== langkah ? 'sm:hidden' : ''}>
                        <FormField {...f} form={form} />
                    </div>
                ))}
                {link && <Link href={link[0]} className="aksi-teks block text-right text-xs text-accent">{link[1]}</Link>}
                {duaLangkah && langkah === 1 && (
                    <Button type="button" variant="accent" className="!hidden w-full py-3 sm:!flex sm:justify-center" onClick={lanjut}>Selanjutnya</Button>
                )}
                {duaLangkah && langkah === 2 && (
                    <Button type="button" variant="outline" className="!hidden w-full sm:!flex sm:justify-center" onClick={() => setLangkah(1)}>Sebelumnya</Button>
                )}
                <Button variant="accent" className={`w-full py-3 ${duaLangkah && langkah === 1 ? 'sm:!hidden' : ''}`} disabled={form.processing}>{submit}</Button>
            </form>
        </AuthLayout>
    );
}

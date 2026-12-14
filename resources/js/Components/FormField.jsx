import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const GAYA = 'w-full rounded-xl border-slate-300 text-sm focus:border-accent focus:ring-accent';

export default function FormField({ label, name, form, type = 'text', options, icon: Icon, placeholder, angka }) {
    const [lihat, setLihat] = useState(false);
    const sandi = type === 'password';
    const berkas = useRef(null);

    // kosongkan pilihan berkas setelah form di-reset atau selesai dikirim
    const kosong = !form.data[name];
    useEffect(() => {
        if (kosong && berkas.current) berkas.current.value = '';
    }, [kosong, form.recentlySuccessful]);
    const props = {
        name,
        placeholder,
        value: form.data[name],
        // kolom angka: karakter selain digit langsung dibuang, sepanjang maksimal `angka`
        onChange: (e) => form.setData(name, angka ? e.target.value.replace(/\D/g, '').slice(0, angka) : e.target.value),
        inputMode: angka ? 'numeric' : undefined,
        'aria-invalid': Boolean(form.errors[name]),
        className: `${GAYA} ${form.errors[name] ? '!border-danger' : ''} ${Icon ? 'pl-10' : ''} ${sandi ? 'pr-10' : ''}`,
    };

    return (
        <div className="text-sm">
            <label className="block font-medium text-slate-700">
                {label}
                <span className="relative mt-1 block">
                    {Icon && <Icon size={16} className="absolute left-3 top-3 text-slate-500" />}
                    {options ? (
                        <select {...props}>
                            <option value="">Pilih</option>
                            {options.map(([id, teks]) => <option key={id} value={id}>{teks}</option>)}
                        </select>
                    ) : type === 'textarea' ? (
                        <textarea rows={4} {...props} />
                    ) : type === 'file' ? (
                        <input ref={berkas} type="file" name={name} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => form.setData(name, e.target.files[0])} className="w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-canvas p-2 text-sm transition hover:border-accent hover:bg-teal-50 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white file:transition hover:file:bg-secondary" />
                    ) : (
                        <input {...props} type={sandi && lihat ? 'text' : type} />
                    )}
                    {sandi && (
                        <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-3 top-2.5 rounded text-slate-500 transition hover:text-primary active:scale-90" aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                            {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    )}
                </span>
            </label>
            {form.errors[name] && <p role="alert" className="mt-1 text-xs text-danger">{form.errors[name]}</p>}
        </div>
    );
}

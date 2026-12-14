import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

const GAYA = 'w-full rounded-xl border-slate-300 text-sm focus:border-teal-600 focus:ring-teal-600';

export default function FormField({ label, name, form, type = 'text', options, icon: Icon, placeholder }) {
    const [lihat, setLihat] = useState(false);
    const sandi = type === 'password';
    const props = {
        name,
        placeholder,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
        className: `${GAYA} ${Icon ? 'pl-10' : ''} ${sandi ? 'pr-10' : ''}`,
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
                    ) : (
                        <input {...props} type={sandi && lihat ? 'text' : type} />
                    )}
                    {sandi && (
                        <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-3 top-2.5 text-slate-500" aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                            {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    )}
                </span>
            </label>
            {form.errors[name] && <p className="mt-1 text-xs text-red-600">{form.errors[name]}</p>}
        </div>
    );
}

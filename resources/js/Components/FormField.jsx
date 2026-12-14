const GAYA = 'mt-1 w-full rounded-lg border-slate-300 text-sm focus:border-blue-600 focus:ring-blue-600';

export default function FormField({ label, name, form, type = 'text', options }) {
    const props = {
        name,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
        className: GAYA,
    };

    return (
        <label className="block text-sm font-medium text-slate-700">
            {label}
            {options ? (
                <select {...props}>
                    <option value="">Pilih</option>
                    {options.map(([id, teks]) => <option key={id} value={id}>{teks}</option>)}
                </select>
            ) : type === 'textarea' ? (
                <textarea rows={4} {...props} />
            ) : (
                <input type={type} {...props} />
            )}
            {form.errors[name] && <span className="mt-1 block text-xs text-red-600">{form.errors[name]}</span>}
        </label>
    );
}

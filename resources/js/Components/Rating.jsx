import { useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import FormField from './FormField';

export default function Rating({ value, onChange, small = false }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" disabled={!onChange} onClick={() => onChange(n)} aria-label={`${n} bintang`} className={`rounded transition duration-150 ${onChange ? 'cursor-pointer hover:scale-125 active:scale-90' : ''}`}>
                    <Star size={small ? 16 : 28} className={n <= value ? 'fill-warning text-warning' : `text-slate-300 ${onChange ? 'hover:text-warning' : ''}`} />
                </button>
            ))}
        </div>
    );
}

Rating.Form = function RatingForm({ url }) {
    const form = useForm({ nilai: 0, komentar: '' });

    const kirim = (e) => {
        e.preventDefault();
        form.post(url);
    };

    return (
        <Card title="Beri umpan balik">
            <form onSubmit={kirim} className="space-y-3">
                <Rating value={form.data.nilai} onChange={(n) => form.setData('nilai', n)} />
                <FormField name="komentar" label="Komentar" type="textarea" form={form} />
                <Button disabled={form.processing || !form.data.nilai}>Kirim penilaian</Button>
            </form>
        </Card>
    );
};

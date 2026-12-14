import { Check, Clock } from 'lucide-react';

export default function Timeline({ items }) {
    return (
        <ol>
            {items.map((r, i) => {
                const terakhir = i === items.length - 1;
                const berjalan = terakhir && !['Selesai', 'Ditolak', 'Dibatalkan'].includes(r.status_baru);
                const Icon = berjalan ? Clock : Check;

                return (
                    <li key={r.id_riwayat} className="relative flex gap-3 pb-6 last:pb-0">
                        {!terakhir && <span className="absolute left-4 top-8 h-full w-0.5 bg-accent" />}
                        <span className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${berjalan ? 'bg-secondary' : 'bg-accent'}`}><Icon size={16} /></span>
                        <span className="text-sm">
                            <span className="block font-semibold text-primary">{r.status_baru}</span>
                            <span className="block text-xs text-neutral">{r.waktu.slice(0, 10)} {r.catatan}</span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

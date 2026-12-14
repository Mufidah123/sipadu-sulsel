import Card from './Card';

const WARNA = { biru: 'bg-blue-600', hijau: 'bg-teal-600', oranye: 'bg-amber-500', merah: 'bg-red-600' };

export default function StatCard({ label, value, icon: Icon, warna = 'biru' }) {
    return (
        <Card>
            <div className="flex items-center gap-4">
                <span className={`grid h-12 w-12 place-items-center rounded-full text-white ${WARNA[warna]}`}>
                    <Icon size={22} />
                </span>
                <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="text-3xl font-bold text-slate-800">{value.toLocaleString('id-ID')}</p>
                </div>
            </div>
        </Card>
    );
}

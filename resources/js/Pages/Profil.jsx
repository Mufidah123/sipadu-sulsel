import Avatar from '../Components/Avatar';
import FormCard from '../Components/FormCard';
import AppLayout from '../Layouts/AppLayout';

const DATA = [{ name: 'nama', label: 'Nama' }, { name: 'telepon', label: 'Telepon', angka: 15 }];
const SANDI = [
    { name: 'sandi_lama', label: 'Kata sandi lama', type: 'password' },
    { name: 'password', label: 'Kata sandi baru', type: 'password' },
    { name: 'password_confirmation', label: 'Ulangi kata sandi baru', type: 'password' },
];

export default function Profil({ profil }) {
    return (
        <AppLayout title="Profil Saya" subtitle={`${profil.email} (${profil.peran})`}>
            <Avatar nama={profil.nama} size="lg" />
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <FormCard title="Data diri" url="/profil" method="patch" fields={DATA} initial={profil} />
                <FormCard title="Ganti kata sandi" url="/profil/sandi" method="put" fields={SANDI} />
            </div>
        </AppLayout>
    );
}

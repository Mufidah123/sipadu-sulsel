import MasterData from '../Components/MasterData';

const FIELDS = [
    { name: 'nama', label: 'Nama' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Kata sandi (kosongkan jika tidak diubah)', type: 'password' },
];
const KOLOM = [
    { key: 'nama', label: 'Nama' },
    { key: 'email', label: 'Email' },
];

export default function Petugas({ petugas }) {
    return <MasterData title="Manajemen Petugas" nama="Petugas" subtitle="Kelola petugas lapangan di instansi Anda" url="/petugas" fields={FIELDS} columns={KOLOM} rows={petugas} toggle />;
}

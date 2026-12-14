import MasterData from '../../Components/MasterData';

const KOLOM = [
    { key: 'nama', label: 'Nama' },
    { key: 'email', label: 'Email' },
    { key: 'peran', label: 'Peran' },
    { key: 'status_aktif', label: 'Status', render: (r) => (r.status_aktif ? 'Aktif' : 'Nonaktif') },
];

export default function Akun({ akun, peran, instansi }) {
    const fields = [
        { name: 'nama', label: 'Nama' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'password', label: 'Kata sandi (kosongkan jika tidak diubah)', type: 'password' },
        { name: 'peran', label: 'Peran', options: peran },
        { name: 'id_instansi', label: 'OPD (Admin Instansi dan Petugas)', options: instansi },
    ];

    return <MasterData title="Manajemen Akun" url="/admin-provinsi/akun" fields={fields} columns={KOLOM} rows={akun} toggle />;
}

import MasterData from '../../Components/MasterData';

const FIELDS = [
    { name: 'nama', label: 'Nama OPD' },
    { name: 'singkatan', label: 'Singkatan' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'telepon', label: 'Telepon', angka: 15 },
];
const KOLOM = [
    { key: 'singkatan', label: 'Kode' },
    { key: 'nama', label: 'Nama OPD' },
    { key: 'email', label: 'Email' },
    { key: 'petugas', label: 'Petugas' },
];

export default function Instansi({ instansi }) {
    return <MasterData title="Daftar OPD" nama="OPD" subtitle="Kelola organisasi perangkat daerah Provinsi Sulawesi Selatan" url="/admin-provinsi/opd" fields={FIELDS} columns={KOLOM} rows={instansi} toggle />;
}

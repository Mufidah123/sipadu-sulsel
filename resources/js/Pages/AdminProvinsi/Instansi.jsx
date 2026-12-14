import MasterData from '../../Components/MasterData';

const FIELDS = [
    { name: 'nama', label: 'Nama OPD' },
    { name: 'singkatan', label: 'Singkatan' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'telepon', label: 'Telepon' },
];
const KOLOM = [...FIELDS.map((f) => ({ key: f.name, label: f.label })), { key: 'status_aktif', label: 'Status', render: (r) => (r.status_aktif ? 'Aktif' : 'Nonaktif') }];

export default function Instansi({ instansi }) {
    return <MasterData title="Manajemen OPD" url="/admin-provinsi/opd" fields={FIELDS} columns={KOLOM} rows={instansi} toggle />;
}

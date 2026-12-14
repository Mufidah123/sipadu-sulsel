import { Link, usePage } from '@inertiajs/react';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';

const KOLOM = [
    { key: 'nomor_tiket', label: 'Tiket', render: (r) => <span className="font-medium text-primary">{r.nomor_tiket}</span> },
    { key: 'judul', label: 'Judul', render: (r) => <span className="font-medium text-primary">{r.judul}</span> },
    { key: 'kategori', label: 'Kategori' },
    { key: 'alamat', label: 'Lokasi' },
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge garis status={r.terlambat ? 'Terlambat' : r.status} /> },
    { key: 'aksi', label: 'Aksi', render: (r) => <Link className="aksi-teks whitespace-nowrap text-primary" href={`/pengaduan/${r.id}`}>Lihat detail</Link> },
];

const INSTANSI = { key: 'instansi', label: 'Instansi' };

export default function PengaduanTable({ rows }) {
    const { peran } = usePage().props.auth.user;
    // Admin OPD dan Petugas hanya melihat instansinya sendiri, jadi kolom ini tidak perlu
    const kolom = ['Admin Provinsi', 'Pimpinan'].includes(peran) ? [...KOLOM.slice(0, 4), INSTANSI, ...KOLOM.slice(4)] : KOLOM;

    return <DataTable polos columns={kolom} rows={rows} />;
}

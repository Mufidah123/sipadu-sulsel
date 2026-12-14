import MasterData from '../../Components/MasterData';

const KOLOM = [{ key: 'nama', label: 'Kategori' }, { key: 'deskripsi', label: 'Deskripsi' }];

export default function Kategori({ kategori, instansi }) {
    const fields = [
        { name: 'nama', label: 'Nama' },
        { name: 'deskripsi', label: 'Deskripsi' },
        { name: 'id_instansi', label: 'OPD penanggung jawab', options: instansi },
    ];

    return <MasterData title="Kategori Pengaduan" nama="Kategori" subtitle="Kelola kategori dan OPD penanggung jawabnya" url="/admin-provinsi/kategori" fields={fields} columns={KOLOM} rows={kategori} />;
}

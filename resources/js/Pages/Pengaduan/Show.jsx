import { useForm, usePage, router } from '@inertiajs/react';
import { CalendarClock, Clock, FileText, MapPin, UserRound } from 'lucide-react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import Berkas from '../../Components/Berkas';
import FormCard from '../../Components/FormCard';
import FormField from '../../Components/FormField';
import useKonfirmasi from '../../Components/Konfirmasi';
import Rating from '../../Components/Rating';
import InfoTile from '../../Components/InfoTile';
import Timeline from '../../Components/Timeline';
import StatusBadge from '../../Components/StatusBadge';
import AppLayout from '../../Layouts/AppLayout';

const LABEL = {
    distribusi: 'Teruskan ke OPD', verifikasi: 'Verifikasi', tolak: 'Tolak', tugaskan: 'Tugaskan petugas',
    proses: 'Mulai proses', laporkan: 'Laporkan selesai', konfirmasi: 'Konfirmasi selesai', kembalikan: 'Belum selesai, kembalikan', batal: 'Batalkan pengaduan', kembalikan_tugas: 'Kembalikan tugas',
};

function Bagian({ judul, children }) {
    return (
        <div className="py-4">
            <h3 className="mb-1 font-semibold text-primary">{judul}</h3>
            <div className="text-neutral">{children}</div>
        </div>
    );
}

export default function Show({ pengaduan: p, riwayat, aksi, instansi, petugas, lampiran, lampiranTanggapan, tanggapan, umpanBalik, daftarKategori }) {
    const { user } = usePage().props.auth;
    const url = `/pengaduan/${p.id}`;
    const form = useForm({ catatan: '', id_instansi: '', id_petugas: '', tenggat: '' });

    const [tanya, modal] = useKonfirmasi();

    const proses = (nama) => {
        form.transform((data) => ({ ...data, aksi: nama }));
        form.post(`/pengaduan/${p.id}/aksi`, { onSuccess: () => form.reset() });
    };

    const jalankan = (nama) => tanya({
        judul: `${LABEL[nama]}?`,
        pesan: `Status atau penanganan pengaduan ${p.nomor_tiket} akan diubah.`,
        bahaya: nama === 'tolak',
        aksi: () => proses(nama),
    });

    return (
        <AppLayout
            title="Detail Pengaduan"
            subtitle="Informasi lengkap dan pembaruan dari instansi terkait."
            action={user.peran === 'Masyarakat' && <Button href="/lacak" variant="soft">Lacak Pengaduan</Button>}
        >
            <div className="grid items-start gap-4 xl:grid-cols-3">
            <div className="space-y-4 xl:col-span-2">
            <Card>
                <div className="flex items-center justify-between gap-3">
                    <StatusBadge status={p.status} />
                    <span className="text-xs text-neutral">{p.nomor_tiket}</span>
                </div>
                <h2 className="my-4 text-xl font-bold text-primary">{p.judul}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    <InfoTile icon={FileText} label="Kategori" value={p.kategori} />
                    <InfoTile icon={MapPin} label="Wilayah" value={p.wilayah} />
                    <InfoTile icon={UserRound} label="Instansi tujuan" value={p.instansi ?? 'Belum ditentukan'} />
                    <InfoTile icon={Clock} label="Tanggal dikirim" value={p.tanggal} />
                    <InfoTile icon={CalendarClock} label={p.terlambat ? 'Tenggat (terlambat)' : 'Tenggat'} value={p.tenggat ?? 'Belum ditentukan'} />
                </div>
                <div className="mt-5 divide-y divide-slate-200 text-sm">
                    <Bagian judul="Lokasi">{p.alamat_lokasi ?? '-'}</Bagian>
                    <Bagian judul="Kronologi"><span className="whitespace-pre-line">{p.uraian}</span></Bagian>
                    <Bagian judul="Lampiran">
                        <span className="flex flex-wrap gap-3">
                            {lampiran.map((l) => (
                                <a key={l.id_lampiran} href={`/lampiran/${l.id_lampiran}`} className="grid h-28 w-36 place-content-center justify-items-center gap-2 rounded-xl bg-blue-50 p-2 text-center text-xs transition duration-200 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md">
                                    <FileText /> <span className="w-32 truncate">{l.nama_berkas}</span>
                                </a>
                            ))}
                            {lampiran.length === 0 && 'Belum ada lampiran.'}
                        </span>
                    </Bagian>
                </div>
            </Card>
            {user.peran !== 'Pimpinan' && (
            <FormCard title="Unggah lampiran" url={`${url}/lampiran`} submit="Unggah" fields={[{ name: 'berkas', label: 'Berkas (maks. 2 MB)', type: 'file' }]} />
            )}
            <Card title="Komentar">
                <ul className="space-y-3 text-sm">
                    {tanggapan.map((t) => (
                        <li key={t.id_tanggapan} className="rounded-xl bg-canvas p-3">
                            <p className="font-semibold">{t.nama} {t.jenis === 'Internal' && <span className="text-xs text-warning">(Internal)</span>}</p>
                            <p>{t.isi}</p>
                            <Berkas items={lampiranTanggapan.filter((l) => l.id_tanggapan === t.id_tanggapan)} />
                        </li>
                    ))}
                </ul>
                {tanggapan.length === 0 && <p className="text-sm text-neutral">Belum ada komentar.</p>}
            </Card>
            {user.peran !== 'Pimpinan' && (
            <FormCard
                title="Tulis komentar"
                url={`${url}/tanggapan`}
                submit="Kirim"
                initial={{ jenis: 'Publik' }}
                fields={[
                    { name: 'isi', label: 'Komentar', type: 'textarea' },
                    { name: 'berkas', label: 'Lampiran (opsional)', type: 'file' },
                    ...(user.peran === 'Masyarakat' ? [] : [{ name: 'jenis', label: 'Jenis', options: [['Publik', 'Publik'], ['Internal', 'Internal']] }]),
                ]}
            />
            )}
            </div>
            <div className="space-y-4">
            {['Admin Provinsi', 'Admin Instansi'].includes(user.peran) && (
                <FormCard
                    title="Prioritas"
                    url={`${url}/prioritas`}
                    method="patch"
                    initial={p}
                    konfirmasi={{ judul: 'Ubah prioritas?', pesan: 'Prioritas pengaduan akan diperbarui.' }}
                    fields={[{ name: 'prioritas', label: 'Tingkat prioritas', options: ['Rendah', 'Sedang', 'Tinggi'].map((v) => [v, v]) }]}
                />
            )}
            <Card title="Riwayat Penanganan">
                <Timeline items={riwayat} />
            </Card>
            {umpanBalik ? (
                <Card title="Umpan balik">
                    <Rating value={umpanBalik.nilai} />
                    <p className="mt-2 text-sm">{umpanBalik.komentar}</p>
                </Card>
            ) : user.peran === 'Masyarakat' && p.status === 'Selesai' && <Rating.Form url={`${url}/umpan-balik`} />}
            {['Admin Provinsi', 'Admin Instansi'].includes(user.peran) && p.status === 'Menunggu Verifikasi' && (
                <label className="block text-sm">Koreksi kategori{' '}
                    <select defaultValue={p.id_kategori} className="rounded-lg border-slate-300"
                        onChange={(e) => router.patch(`${url}/kategori`, { id_kategori: e.target.value })}>
                        {daftarKategori.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                </label>
            )}
            {aksi.length > 0 && (
                <Card title="Tindak lanjut">
                    <div className="space-y-3">
                        {aksi.includes('distribusi') && <FormField name="id_instansi" label="OPD tujuan" options={instansi} form={form} />}
                        {aksi.includes('tugaskan') && <FormField name="id_petugas" label="Petugas" options={petugas} form={form} />}
                        {aksi.includes('tugaskan') && <FormField name="tenggat" label="Tenggat penyelesaian" type="date" form={form} />}
                        <FormField name="catatan" label="Catatan (wajib untuk tolak atau kembalikan)" type="textarea" form={form} />
                        <div className="flex flex-wrap gap-2">
                            {aksi.map((a) => <Button key={a} type="button" disabled={form.processing} onClick={() => jalankan(a)}>{LABEL[a]}</Button>)}
                        </div>
                    </div>
                </Card>
            )}
            </div>
            </div>
            {modal}
        </AppLayout>
    );
}

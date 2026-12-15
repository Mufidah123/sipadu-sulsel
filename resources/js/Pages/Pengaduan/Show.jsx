import { useForm, usePage } from '@inertiajs/react';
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
    distribusi: 'Teruskan ke OPD', verifikasi: 'Terima', tolak: 'Tolak', tugaskan: 'Tugaskan petugas',
    proses: 'Mulai dikerjakan', laporkan: 'Ajukan penyelesaian', setujui: 'Setujui', perbaiki: 'Minta perbaikan', alihkan: 'Kembalikan ke Provinsi', konfirmasi: 'Konfirmasi selesai', kembalikan: 'Belum selesai, kembalikan',
};

const URAIAN = {
    'Admin Instansi': 'Periksa laporan, tentukan tindak lanjut, dan verifikasi hasil.',
    Petugas: 'Perbarui progres, tambahkan catatan, dan unggah dokumentasi.',
};
// progres mengikuti status
const PROGRES = { Didistribusikan: 25, Diproses: 60, 'Menunggu Persetujuan': 80, 'Menunggu Konfirmasi': 90, Selesai: 100 };
const VARIAN = { tolak: 'danger', alihkan: 'outline', perbaiki: 'outline', kembalikan: 'outline', verifikasi: 'accent', setujui: 'accent', konfirmasi: 'accent', laporkan: 'accent' };

function Bagian({ judul, children }) {
    return (
        <div className="py-4">
            <h3 className="mb-1 font-semibold text-primary">{judul}</h3>
            <div className="text-neutral">{children}</div>
        </div>
    );
}

export default function Show({ pengaduan: p, riwayat, aksi, penugasan, instansi, petugas, lampiran, lampiranTanggapan, tanggapan, umpanBalik }) {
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

    const opd = user.peran === 'Admin Instansi';
    const lapangan = user.peran === 'Petugas';
    const tombol = (daftar) => (
        <div className="flex flex-wrap gap-2">
            {daftar.filter((a) => aksi.includes(a)).map((a) => (
                <Button key={a} type="button" variant={VARIAN[a] ?? 'primary'} disabled={form.processing} onClick={() => jalankan(a)}>{LABEL[a]}</Button>
            ))}
        </div>
    );
    const catatan = <FormField name="catatan" label="Catatan* (wajib)" type="textarea" form={form} />;

    return (
        <AppLayout
            title={opd || lapangan ? `${p.nomor_tiket} · ${p.judul}` : 'Detail Pengaduan'}
            subtitle={URAIAN[user.peran] ?? 'Informasi lengkap dan pembaruan dari instansi terkait.'}
            action={user.peran === 'Masyarakat' && <Button href="/lacak" variant="soft">Lacak Pengaduan</Button>}
        >
            <div className="grid items-start gap-4 xl:grid-cols-3">
            <div className="space-y-4 xl:col-span-2">
            {lapangan && (
                <Card title="Update Progres" action={<StatusBadge status={p.status} />}>
                    <div className="flex justify-between text-sm"><span className="text-neutral">Progres pekerjaan</span><b>{PROGRES[p.status] ?? 0}%</b></div>
                    <div className="h-2 my-3 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-accent" style={{ width: `${PROGRES[p.status] ?? 0}%` }} /></div>
                    <p className="mb-3 text-sm text-neutral">Simpan progres lewat form catatan penanganan di bawah, lalu ajukan penyelesaian.</p>
                    {form.errors.catatan && <p role="alert" className="mb-3 text-sm text-danger">{form.errors.catatan}</p>}
                    {tombol(['proses', 'laporkan'])}
                </Card>
            )}
            <Card title={opd ? 'Informasi Laporan' : undefined}>
                <div className="flex items-center justify-between gap-3">
                    <StatusBadge status={p.status} />
                    <span className="text-xs text-neutral">{p.nomor_tiket}</span>
                </div>
                <h2 className="my-4 text-xl font-bold text-primary">{p.judul}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    <InfoTile icon={FileText} label="Kategori" value={p.kategori} />
                    <InfoTile icon={MapPin} label="Wilayah" value={p.wilayah} />
                    {opd && <InfoTile icon={UserRound} label="Pelapor" value="Warga (disamarkan)" />}
                    {penugasan && (opd || lapangan) && <InfoTile icon={UserRound} label={opd ? 'Petugas' : 'Ditugaskan oleh'} value={opd ? penugasan.petugas : penugasan.penugas} />}
                    <InfoTile icon={UserRound} label="Instansi tujuan" value={p.instansi ?? 'Belum ditentukan'} />
                    <InfoTile icon={Clock} label="Tanggal dikirim" value={p.tanggal} />
                    <InfoTile icon={CalendarClock} label={p.terlambat ? 'Tenggat (terlambat)' : 'Tenggat'} value={p.tenggat ?? 'Belum ditentukan'} />
                </div>
                <div className="mt-5 text-sm divide-y divide-slate-200">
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
                        <li key={t.id_tanggapan} className="p-3 rounded-xl bg-canvas">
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
                title={lapangan ? 'Catatan penanganan' : 'Tulis komentar'}
                url={`${url}/tanggapan`}
                submit={lapangan ? 'Simpan progres' : 'Kirim'}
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
            {opd && (
                <>
                    <Card title="Tindakan Admin OPD">
                        <div className="space-y-3">
                            {tombol(['verifikasi', 'tolak', 'alihkan'])}
                            {aksi.includes('tugaskan') && (
                                <>
                                    <FormField name="id_petugas" label="Tugaskan petugas" options={petugas} form={form} />
                                    <FormField name="tenggat" label="Tenggat" type="date" form={form} />
                                    {tombol(['tugaskan'])}
                                </>
                            )}
                            {(aksi.includes('tolak') || aksi.includes('perbaiki')) && catatan}
                            {aksi.length === 0 && <p className="text-sm text-neutral">Tidak ada tindakan pada status ini.</p>}
                        </div>
                    </Card>
                    <Card title="Verifikasi Hasil">
                        <p className="mb-3 text-sm text-neutral">{aksi.includes('setujui') ? 'Petugas mengajukan penyelesaian. Periksa komentar dan lampirannya.' : 'Menunggu pengajuan penyelesaian dari petugas.'}</p>
                        {tombol(['setujui', 'perbaiki'])}
                    </Card>
                </>
            )}
            {!opd && !lapangan && aksi.length > 0 && (
                <Card title="Tindak lanjut">
                    <div className="space-y-3">
                        {aksi.includes('distribusi') && <FormField name="id_instansi" label="OPD tujuan" options={instansi} form={form} />}
                        {aksi.includes('kembalikan') && catatan}
                        {tombol(['distribusi', 'konfirmasi', 'kembalikan'])}
                    </div>
                </Card>
            )}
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
            </div>
            </div>
            {modal}
        </AppLayout>
    );
}

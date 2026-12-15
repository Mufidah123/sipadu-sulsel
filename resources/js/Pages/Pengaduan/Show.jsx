
import { useForm, usePage, router } from '@inertiajs/react';
import { CalendarClock, Clock, FileText, MapPin, UserRound } from 'lucide-react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import Berkas from '../../Components/Berkas';
import FormCard from '../../Components/FormCard';
import FormField from '../../Components/FormField';
import useKonfirmasi from '../../Components/Konfirmasi';
import Peta from '../../Components/Peta';
import Rating from '../../Components/Rating';
import InfoTile from '../../Components/InfoTile';
import Timeline from '../../Components/Timeline';
import StatusBadge from '../../Components/StatusBadge';
import AppLayout from '../../Layouts/AppLayout';

const LABEL = {
    distribusi: 'Teruskan ke OPD',
    verifikasi: 'Verifikasi',
    tolak: 'Tolak',
    tugaskan: 'Tugaskan petugas',
    proses: 'Mulai proses',
    laporkan: 'Laporkan selesai',
    setujui: 'Setujui',
    perbaiki: 'Minta perbaikan',
    alihkan: 'Kembalikan ke Provinsi',
    konfirmasi: 'Konfirmasi selesai',
    kembalikan: 'Belum selesai, kembalikan',
    batal: 'Batalkan pengaduan',
    kembalikan_tugas: 'Kembalikan tugas ke Admin OPD',
};

const URAIAN = {
    'Admin Instansi': 'Periksa laporan, tentukan tindak lanjut, dan verifikasi hasil.',
    Petugas: 'Perbarui progres, tambahkan catatan, dan unggah dokumentasi.',
};

// Progres mengikuti status pengaduan.
const PROGRES = {
    Didistribusikan: 25,
    Diproses: 60,
    'Menunggu Persetujuan': 80,
    'Menunggu Konfirmasi': 90,
    Selesai: 100,
};

const VARIAN = {
    tolak: 'danger',
    alihkan: 'outline',
    perbaiki: 'outline',
    kembalikan: 'outline',
    verifikasi: 'accent',
    setujui: 'accent',
    konfirmasi: 'accent',
    laporkan: 'accent',
};

function Bagian({ judul, children }) {
    return (
        <div className="py-4">
            <h3 className="mb-1 font-semibold text-primary">{judul}</h3>
            <div className="text-neutral">{children}</div>
        </div>
    );
}

export default function Show({
    pengaduan: p,
    riwayat,
    aksi,
    penugasan,
    instansi,
    petugas,
    lampiran,
    lampiranTanggapan,
    tanggapan,
    umpanBalik,
    daftarKategori,
}) {
    const { user } = usePage().props.auth;
    const url = `/pengaduan/${p.id}`;

    const form = useForm({
        catatan: '',
        id_instansi: '',
        id_petugas: '',
        tenggat: '',
    });

    const [tanya, modal] = useKonfirmasi();
    const progres = useForm({ progres: p.progres });

    const proses = (nama) => {
        form.transform((data) => ({
            ...data,
            aksi: nama,
        }));

        form.post(`${url}/aksi`, {
            onSuccess: () => form.reset(),
        });
    };

    const jalankan = (nama) => tanya({
        judul: `${LABEL[nama] ?? nama}?`,
        pesan: `Status atau penanganan pengaduan ${p.nomor_tiket} akan diubah.`,
        bahaya: nama === 'tolak',
        aksi: () => proses(nama),
    });

    const opd = user.peran === 'Admin Instansi';
    const lapangan = user.peran === 'Petugas';
    const adminProvinsi = user.peran === 'Admin Provinsi';

    // Menampilkan tombol berdasarkan aksi yang diizinkan backend.
    const tombol = (daftar) => (
        <div className="flex flex-wrap gap-2">
            {daftar.filter((a) => aksi.includes(a)).map((a) => (
                <Button
                    key={a}
                    type="button"
                    variant={VARIAN[a] ?? 'primary'}
                    disabled={form.processing}
                    onClick={() => jalankan(a)}
                >
                    {LABEL[a] ?? a}
                </Button>
            ))}
        </div>
    );

    const catatan = (
        <FormField
            name="catatan"
            label="Catatan (wajib)"
            type="textarea"
            form={form}
        />
    );

    return (
        <AppLayout
            title={opd || lapangan ? `${p.nomor_tiket} · ${p.judul}` : 'Detail Pengaduan'}
            subtitle={URAIAN[user.peran] ?? 'Informasi lengkap dan pembaruan dari instansi terkait.'}
            action={user.peran === 'Masyarakat' && (
                <Button href="/lacak" variant="soft">
                    Lacak Pengaduan
                </Button>
            )}
        >
            <div className="grid items-start gap-4 xl:grid-cols-3">

                {/* KOLOM UTAMA */}
                <div className="space-y-4 xl:col-span-2">

                    {/* PROGRES PETUGAS */}
                    {lapangan && (
                        <Card
                            title="Update Progres"
                            action={<StatusBadge status={p.status} />}
                        >
                            <div className="flex justify-between text-sm">
                                <span className="text-neutral">Progres pekerjaan</span>
                                <b>{p.progres}%</b>
                            </div>

                            <div className="my-3 h-2 rounded-full bg-slate-200">
                                <div
                                    className="h-2 rounded-full bg-accent"
                                    style={{
                                        width: `${p.progres}%`,
                                    }}
                                />
                            </div>

                            {p.status === 'Diproses' && (
                                <div className="mb-4 flex items-center gap-3">
                                    <input
                                        type="range"
                                        min="0"
                                        max="99"
                                        step="5"
                                        aria-label="Persentase progres"
                                        value={progres.data.progres}
                                        onChange={(e) => progres.setData('progres', Number(e.target.value))}
                                        className="flex-1 accent-accent"
                                    />
                                    <Button type="button" variant="outline" disabled={progres.processing} onClick={() => progres.patch(`${url}/progres`, { preserveScroll: true })}>
                                        Simpan progres
                                    </Button>
                                </div>
                            )}
                            <p className="mb-3 text-sm text-neutral">
                                Catatan penanganan ditulis pada form di bawah, lalu ajukan penyelesaian.
                            </p>
                            {aksi.includes('kembalikan_tugas') && catatan}

                            {form.errors.catatan && (
                                <p role="alert" className="mb-3 text-sm text-danger">
                                    {form.errors.catatan}
                                </p>
                            )}

                            {tombol(['proses', 'laporkan', 'kembalikan_tugas'])}
                        </Card>
                    )}

                    {/* INFORMASI PENGADUAN */}
                    <Card title={opd ? 'Informasi Laporan' : undefined}>
                        <div className="flex items-center justify-between gap-3">
                            <StatusBadge status={p.status} />
                            <span className="text-xs text-neutral">
                                {p.nomor_tiket}
                            </span>
                        </div>

                        <h2 className="my-4 text-xl font-bold text-primary">
                            {p.judul}
                        </h2>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <InfoTile
                                icon={FileText}
                                label="Kategori"
                                value={p.kategori}
                            />

                            <InfoTile
                                icon={MapPin}
                                label="Wilayah"
                                value={p.wilayah}
                            />

                            {opd && (
                                <InfoTile
                                    icon={UserRound}
                                    label="Pelapor"
                                    value="Warga (disamarkan)"
                                />
                            )}

                            {penugasan && (opd || lapangan) && (
                                <InfoTile
                                    icon={UserRound}
                                    label={opd ? 'Petugas' : 'Ditugaskan oleh'}
                                    value={opd ? penugasan.petugas : penugasan.penugas}
                                />
                            )}

                            <InfoTile
                                icon={UserRound}
                                label="Instansi tujuan"
                                value={p.instansi ?? 'Belum ditentukan'}
                            />

                            <InfoTile
                                icon={Clock}
                                label="Tanggal dikirim"
                                value={p.tanggal}
                            />

                            <InfoTile
                                icon={CalendarClock}
                                label={p.terlambat ? 'Tenggat (terlambat)' : 'Tenggat'}
                                value={p.tenggat ?? 'Belum ditentukan'}
                            />
                        </div>

                        <div className="mt-5 divide-y divide-slate-200 text-sm">
                            <Bagian judul="Lokasi">
                                {p.alamat_lokasi ?? '-'}
                            </Bagian>

                            <Bagian judul="Kronologi">
                                <span className="whitespace-pre-line">
                                    {p.uraian}
                                </span>
                            </Bagian>

                            <Bagian judul="Lampiran">
                                <span className="flex flex-wrap gap-3">
                                    {lampiran.map((l) => (
                                        <a
                                            key={l.id_lampiran}
                                            href={`/lampiran/${l.id_lampiran}`}
                                            className="grid h-28 w-36 place-content-center justify-items-center gap-2 rounded-xl bg-blue-50 p-2 text-center text-xs transition duration-200 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md"
                                        >
                                            <FileText />
                                            <span className="w-32 truncate">
                                                {l.nama_berkas}
                                            </span>
                                        </a>
                                    ))}

                                    {lampiran.length === 0 && 'Belum ada lampiran.'}
                                </span>
                            </Bagian>
                        </div>
                    </Card>

                    {/* LOKASI DI PETA */}
                    {p.lintang && (
                        <Card title="Lokasi di Peta">
                            <Peta titik={[{ lintang: p.lintang, bujur: p.bujur }]} />
                        </Card>
                    )}

                    {/* UNGGAH LAMPIRAN */}
                    {user.peran !== 'Pimpinan' && (
                        <FormCard
                            title="Unggah lampiran"
                            url={`${url}/lampiran`}
                            submit="Unggah"
                            fields={[
                                {
                                    name: 'berkas',
                                    label: 'Berkas (maks. 2 MB)',
                                    type: 'file',
                                },
                            ]}
                        />
                    )}

                    {/* KOMENTAR */}
                    <Card title="Komentar">
                        <ul className="space-y-3 text-sm">
                            {tanggapan.map((t) => (
                                <li
                                    key={t.id_tanggapan}
                                    className="rounded-xl bg-canvas p-3"
                                >
                                    <p className="font-semibold">
                                        {t.nama}{' '}
                                        {t.jenis === 'Internal' && (
                                            <span className="text-xs text-warning">
                                                (Internal)
                                            </span>
                                        )}
                                    </p>

                                    <p>{t.isi}</p>

                                    <Berkas
                                        items={lampiranTanggapan.filter(
                                            (l) => l.id_tanggapan === t.id_tanggapan
                                        )}
                                    />
                                </li>
                            ))}
                        </ul>

                        {tanggapan.length === 0 && (
                            <p className="text-sm text-neutral">
                                Belum ada komentar.
                            </p>
                        )}
                    </Card>

                    {/* FORM KOMENTAR DAN CATATAN PETUGAS */}
                    {user.peran !== 'Pimpinan' && (
                        <FormCard
                            title={lapangan ? 'Catatan penanganan' : 'Tulis komentar'}
                            url={`${url}/tanggapan`}
                            submit={lapangan ? 'Simpan progres' : 'Kirim'}
                            initial={{ jenis: 'Publik' }}
                            fields={[
                                {
                                    name: 'isi',
                                    label: 'Komentar',
                                    type: 'textarea',
                                },
                                {
                                    name: 'berkas',
                                    label: 'Lampiran (opsional)',
                                    type: 'file',
                                },
                                ...(user.peran === 'Masyarakat'
                                    ? []
                                    : [{
                                        name: 'jenis',
                                        label: 'Jenis',
                                        options: [
                                            ['Publik', 'Publik'],
                                            ['Internal', 'Internal'],
                                        ],
                                    }]),
                            ]}
                        />
                    )}
                </div>

                {/* KOLOM TINDAKAN DAN INFORMASI */}
                <div className="space-y-4">

                    {/* TINDAKAN ADMIN OPD */}
                    {opd && (
                        <Card title="Tindakan Admin OPD">
                            <div className="space-y-4">

                                {/* VERIFIKASI DAN PENOLAKAN */}
                                <div>
                                    <p className="mb-2 text-sm text-neutral">
                                        Periksa laporan dan tentukan tindak lanjut.
                                    </p>

                                    {tombol([
                                        'verifikasi',
                                        'tolak',
                                        'alihkan',
                                    ])}
                                </div>

                                {/* PENUGASAN PETUGAS */}
                                {aksi.includes('tugaskan') && (
                                    <div className="space-y-3 border-t border-slate-200 pt-3">
                                        <h4 className="font-semibold text-primary">
                                            Penugasan Petugas
                                        </h4>

                                        <FormField
                                            name="id_petugas"
                                            label="Pilih petugas"
                                            options={petugas}
                                            form={form}
                                        />

                                        <FormField
                                            name="tenggat"
                                            label="Tenggat"
                                            type="date"
                                            form={form}
                                        />

                                        {tombol(['tugaskan'])}
                                    </div>
                                )}

                                {/* VERIFIKASI HASIL */}
                                {(aksi.includes('setujui') || aksi.includes('perbaiki')) && (
                                    <div className="space-y-3 border-t border-slate-200 pt-3">
                                        <h4 className="font-semibold text-primary">
                                            Verifikasi Hasil
                                        </h4>

                                        <p className="text-sm text-neutral">
                                            Petugas telah mengajukan penyelesaian.
                                            Periksa komentar dan lampiran sebelum
                                            mengambil keputusan.
                                        </p>

                                        {tombol(['setujui', 'perbaiki'])}
                                    </div>
                                )}

                                {/* CATATAN */}
                                {(aksi.includes('tolak') || aksi.includes('perbaiki')) && (
                                    <div className="border-t border-slate-200 pt-3">
                                        {catatan}
                                    </div>
                                )}

                                {aksi.length === 0 && (
                                    <p className="text-sm text-neutral">
                                        Tidak ada tindakan pada status ini.
                                    </p>
                                )}
                            </div>
                        </Card>
                    )}

                    {/* TINDAKAN ADMIN PROVINSI DAN PERAN LAIN */}
                    {!opd && !lapangan && aksi.length > 0 && (
                        <Card title="Tindak Lanjut">
                            <div className="space-y-3">

                                {aksi.includes('distribusi') && (
                                    <FormField
                                        name="id_instansi"
                                        label="OPD tujuan"
                                        options={instansi}
                                        form={form}
                                    />
                                )}

                                {aksi.includes('tugaskan') && (
                                    <>
                                        <FormField
                                            name="id_petugas"
                                            label="Petugas"
                                            options={petugas}
                                            form={form}
                                        />

                                        <FormField
                                            name="tenggat"
                                            label="Tenggat penyelesaian"
                                            type="date"
                                            form={form}
                                        />
                                    </>
                                )}

                                {(aksi.includes('tolak') ||
                                    aksi.includes('kembalikan') ||
                                    aksi.includes('perbaiki')) && catatan}

                                {adminProvinsi && aksi.includes('kembalikan') && (
                                    <p className="text-sm text-neutral">
                                        Gunakan tindakan ini jika pengaduan
                                        perlu dikembalikan ke instansi sebelumnya.
                                    </p>
                                )}

                                {tombol(aksi)}
                            </div>
                        </Card>
                    )}

                    {/* PRIORITAS */}
                    {['Admin Provinsi', 'Admin Instansi'].includes(user.peran) && (
                        <FormCard
                            title="Prioritas"
                            url={`${url}/prioritas`}
                            method="patch"
                            initial={p}
                            konfirmasi={{
                                judul: 'Ubah prioritas?',
                                pesan: 'Prioritas pengaduan akan diperbarui.',
                            }}
                            fields={[
                                {
                                    name: 'prioritas',
                                    label: 'Tingkat prioritas',
                                    options: ['Rendah', 'Sedang', 'Tinggi'].map(
                                        (v) => [v, v]
                                    ),
                                },
                            ]}
                        />
                    )}

                    {/* RIWAYAT PENANGANAN */}
                    <Card title="Riwayat Penanganan">
                        <Timeline items={riwayat} />
                    </Card>

                    {/* UMPAN BALIK */}
                    {umpanBalik ? (
                        <Card title="Umpan Balik">
                            <Rating value={umpanBalik.nilai} />
                            <p className="mt-2 text-sm">
                                {umpanBalik.komentar}
                            </p>
                        </Card>
                    ) : user.peran === 'Masyarakat' && p.status === 'Selesai' ? (
                        <Rating.Form url={`${url}/umpan-balik`} />
                    ) : null}

                    {/* KOREKSI KATEGORI */}
                    {['Admin Provinsi', 'Admin Instansi'].includes(user.peran) &&
                        p.status === 'Menunggu Verifikasi' && (
                            <Card title="Koreksi Kategori">
                                <label className="block text-sm">
                                    Kategori Pengaduan

                                    <select
                                        defaultValue={p.id_kategori}
                                        className="mt-2 w-full rounded-lg border-slate-300"
                                        onChange={(e) =>
                                            router.patch(`${url}/kategori`, {
                                                id_kategori: e.target.value,
                                            })
                                        }
                                    >
                                        {daftarKategori.map(([v, t]) => (
                                            <option key={v} value={v}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </Card>
                        )}
                </div>
            </div>

            {modal}
        </AppLayout>
    );
}

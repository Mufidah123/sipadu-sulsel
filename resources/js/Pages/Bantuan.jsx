import { usePage } from '@inertiajs/react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import Card from '../Components/Card';
import AppLayout from '../Layouts/AppLayout';

const FAQ = [
    ['Bagaimana cara membuat pengaduan?', 'Masuk sebagai warga, pilih menu Buat Pengaduan, isi judul, kategori, lokasi, dan uraian, lalu kirim. Anda bisa menambah lampiran foto atau PDF.', ['Masyarakat']],
    ['Bagaimana cara melacak pengaduan saya?', 'Buka menu Lacak Pengaduan, masukkan nomor laporan (contoh SIP-2026-0001), lalu klik Lacak untuk melihat tahapan penanganan.', ['Masyarakat']],
    ['Apa arti tiap status pengaduan?', 'Menunggu Verifikasi: laporan baru masuk. Diverifikasi: laporan layak diproses. Didistribusikan: sudah ditugaskan ke petugas. Diproses: sedang ditangani. Menunggu Konfirmasi: menunggu persetujuan pelapor. Selesai: sudah dikonfirmasi.', null],
    ['Hasil penanganan belum sesuai, apa yang harus dilakukan?', 'Pada status Menunggu Konfirmasi Anda dapat mengembalikan pengaduan dengan catatan. Jika pengaduan ditolak, Anda dapat mengajukan keberatan lewat menu Ajukan Keberatan.', ['Masyarakat']],
    ['Bagaimana cara menolak atau memverifikasi pengaduan?', 'Buka Pengaduan Masuk, klik Lihat detail, lalu gunakan kartu Tindak lanjut. Catatan wajib diisi saat menolak.', ['Admin Instansi']],
    ['Bagaimana cara menugaskan petugas?', 'Setelah diverifikasi, pilih petugas dan tenggat pada kartu Tindak lanjut. Daftar penugasan ada di menu Penugasan Petugas.', ['Admin Instansi']],
    ['Bagaimana melaporkan tugas selesai?', 'Tulis tanggapan penanganan pada detail tugas terlebih dahulu, lalu klik Laporkan. Warga akan diminta mengonfirmasi.', ['Petugas']],
    ['Bagaimana mengubah profil atau kata sandi?', 'Arahkan kursor ke nama Anda di pojok kanan atas, lalu pilih Profil Saya.', null],
    ['Saya lupa kata sandi.', 'Di halaman masuk, klik Lupa kata sandi lalu ikuti tautan yang dikirim ke email Anda.', null],
];

export default function Bantuan() {
    const { peran } = usePage().props.auth.user;
    const daftar = FAQ.filter(([, , untuk]) => !untuk || untuk.includes(peran));

    return (
        <AppLayout title="Pusat Bantuan" subtitle="Jawaban atas pertanyaan yang sering diajukan.">
            <div className="grid items-start gap-4 lg:grid-cols-3">
                <Card title="Pertanyaan Umum" className="lg:col-span-2">
                    <div className="divide-y divide-slate-100">
                        {daftar.map(([tanya, jawab]) => (
                            <details key={tanya} className="group py-3">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded font-semibold text-primary transition hover:text-accent">
                                    {tanya}
                                    <ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" />
                                </summary>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{jawab}</p>
                            </details>
                        ))}
                    </div>
                </Card>
                <Card title="Hubungi Kami">
                    <ul className="space-y-4 text-sm text-slate-700">
                        <li className="flex gap-3"><Mail size={18} className="shrink-0 text-accent" /> pengaduan@sulselprov.go.id</li>
                        <li className="flex gap-3"><Phone size={18} className="shrink-0 text-accent" /> (0411) 123 456</li>
                        <li className="flex gap-3"><MapPin size={18} className="shrink-0 text-accent" /> Kantor Gubernur Sulawesi Selatan, Jl. Urip Sumoharjo, Makassar</li>
                    </ul>
                    <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-secondary">Layanan: Senin–Jumat, 08.00–16.00 WITA.</p>
                </Card>
            </div>
        </AppLayout>
    );
}

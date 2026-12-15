<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use App\Models\Kategori;
use App\Services\DashboardService;
use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $dashboard, private PengaduanService $pengaduan) {}

    public function index(Request $request)
    {
        $user = $request->user();
        $semua = $this->pengaduan->untuk($user);
        $staf = $user->peran !== 'Masyarakat';
        $filter = $staf ? $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date',
            'saring' => 'nullable|integer',
        ]) : [];
        $q = (clone $semua)
            ->when($filter['dari'] ?? null, fn ($query, $v) => $query->whereDate('tanggal_pengajuan', '>=', $v))
            ->when($filter['sampai'] ?? null, fn ($query, $v) => $query->whereDate('tanggal_pengajuan', '<=', $v));

        $wilayah = DB::table('wilayah')->pluck('nama', 'id_wilayah');
        $data = [
            'ringkasan' => $this->dashboard->ringkasan($q),
            'statistik' => $this->dashboard->statistik($q),
            'terbaru' => (clone $q)->with(['instansi', 'kategori'])->latest('tanggal_pengajuan')->limit(5)->get()
                ->map(fn ($p) => $p->ringkas() + [
                    'lokasi' => $wilayah[$p->id_wilayah] ?? '-',
                    'tenggat' => $p->tenggat?->translatedFormat('d M Y') ?? '-',
                ]),
        ];

        if (! $staf) {
            return Inertia::render('Dashboard', $data);
        }

        // Admin Instansi menyaring per kategori, Admin Provinsi dan Pimpinan per OPD
        [$kolom, $pilihan] = match ($user->peran) {
            'Admin Instansi' => ['id_kategori', Kategori::orderBy('nama')->get()],
            'Petugas' => [null, collect()],
            default => ['id_instansi', Instansi::orderBy('nama')->get()],
        };

        return Inertia::render('DashboardStaf', $data
            + $this->dashboard->staf($semua, $q, $kolom, isset($filter['saring']) ? (int) $filter['saring'] : null)
            + [
                'filter' => (object) $filter,
                'pilihan' => $pilihan->map(fn ($i) => [$i->getKey(), $i->nama]),
                'instansi' => $user->peran === 'Pimpinan' ? $this->dashboard->perInstansi($q) : [],
            ]);
    }

    public function statistik(Request $request)
    {
        abort_unless(in_array($request->user()->peran, ['Pimpinan', 'Admin Provinsi']), 403);

        $q = $this->pengaduan->untuk($request->user());

        return Inertia::render('Statistik', [
            'statistik' => $this->dashboard->statistik($q),
            'instansi' => $this->dashboard->perInstansi($q),
        ]);
    }

    /** Unduh rekap kinerja instansi sebagai CSV (bisa dibuka di Excel). */
    public function unduh(Request $request)
    {
        abort_unless(in_array($request->user()->peran, ['Pimpinan', 'Admin Provinsi']), 403);
        $baris = $this->dashboard->perInstansi($this->pengaduan->untuk($request->user()));

        return response()->streamDownload(function () use ($baris) {
            $f = fopen('php://output', 'w');
            fwrite($f, "\xEF\xBB\xBF"); // BOM agar Excel membaca UTF-8
            fputcsv($f, ['Instansi', 'Total', 'Selesai (%)', 'Terlambat', 'Rata-rata (hari)']);
            foreach ($baris as $b) {
                fputcsv($f, [$b->nama, $b->total, $b->persen, $b->terlambat, $b->hari]);
            }
            fclose($f);
        }, 'laporan-kinerja-instansi-'.now()->format('Ymd').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Lima tahap yang ditampilkan di halaman Lacak; tiap tahap cocok dengan satu status. */
    private const TAHAP = [
        ['Pengaduan diterima', 'Laporan berhasil dikirimkan.', 'Menunggu Verifikasi'],
        ['Verifikasi laporan', 'Informasi dan kelengkapan laporan telah diperiksa.', 'Diverifikasi'],
        ['Diteruskan ke instansi', 'Laporan diteruskan kepada instansi yang berwenang.', 'Didistribusikan'],
        ['Penanganan berlangsung', 'Petugas sedang melakukan tindak lanjut.', 'Diproses'],
        ['Konfirmasi warga', 'Anda akan diminta memberi tanggapan setelah ada hasil.', 'Menunggu Konfirmasi'],
    ];

    public function lacak(Request $request)
    {
        $tiket = trim($request->string('tiket'));
        $p = $tiket ? $this->pengaduan->untuk($request->user())->with(['kategori', 'instansi'])->whereRaw('UPPER(nomor_tiket) = ?', [mb_strtoupper($tiket)])->first() : null;

        if (! $p) {
            return Inertia::render('Lacak', ['tiket' => $tiket, 'hasil' => null]);
        }

        $riwayat = DB::table('riwayat_status')->where('id_pengaduan', $p->getKey())->orderBy('id_riwayat')->get();
        $tanggal = fn (string $status) => $riwayat->firstWhere('status_baru', $status)?->waktu;
        $ditolak = $p->status === 'Ditolak';
        $selesai = $p->status === 'Selesai';

        $tahap = collect(self::TAHAP)->map(function ($t, $i) use ($tanggal, $selesai, $ditolak) {
            $waktu = $tanggal($t[2]) ?? ($i === 4 && $selesai ? $tanggal('Selesai') : null);

            return ['judul' => $t[0], 'uraian' => $t[1], 'tanggal' => $waktu ? \Illuminate\Support\Carbon::parse($waktu)->translatedFormat('d M Y') : null, 'selesai' => (bool) $waktu && ! ($ditolak && $i > 0)];
        })->values();

        if ($ditolak) {
            $tahap = $tahap->take(2)->map(fn ($t, $i) => $i === 1 ? ['judul' => 'Laporan ditolak', 'uraian' => $riwayat->firstWhere('status_baru', 'Ditolak')?->catatan ?: 'Laporan tidak dapat diproses.', 'tanggal' => $tanggal('Ditolak') ? \Illuminate\Support\Carbon::parse($tanggal('Ditolak'))->translatedFormat('d M Y') : null, 'selesai' => true, 'gagal' => true] : $t)->values();
        }

        $jumlahSelesai = $tahap->where('selesai', true)->count();
        $berjalan = ! $ditolak && ! $selesai && $jumlahSelesai < $tahap->count() ? $jumlahSelesai : null;

        return Inertia::render('Lacak', [
            'tiket' => $tiket,
            'hasil' => [
                'id' => $p->getKey(),
                'nomor_tiket' => $p->nomor_tiket,
                'judul' => $p->judul,
                'status' => $p->status,
                'kategori' => $p->kategori?->nama,
                'wilayah' => DB::table('wilayah')->where('id_wilayah', $p->id_wilayah)->value('nama'),
                'instansi' => $p->instansi?->nama,
                'tahap' => $tahap,
                'berjalan' => $berjalan,
                'posisi' => min($tahap->count(), $jumlahSelesai + ($berjalan === null ? 0 : 1)),
                'total' => $tahap->count(),
            ],
        ]);
    }
}

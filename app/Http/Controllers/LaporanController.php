<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/** Laporan, monitoring instansi, dan evaluasi pelayanan. */
class LaporanController extends Controller
{
    public function __construct(private DashboardService $dashboard, private PengaduanService $pengaduan) {}

    public function index(Request $request)
    {
        [$q, $filter] = $this->data($request, ['Admin Instansi', 'Admin Provinsi', 'Pimpinan']);
        $statistik = $this->dashboard->statistik($q);

        return Inertia::render('Laporan', [
            'filter' => (object) $filter,
            'statistik' => $statistik,
            'total' => (clone $q)->count(),
            'instansi' => $request->user()->peran === 'Admin Instansi' ? [] : $this->dashboard->perInstansi($q),
        ]);
    }

    public function unduh(Request $request)
    {
        [$q] = $this->data($request, ['Admin Instansi', 'Admin Provinsi', 'Pimpinan']);
        $wilayah = DB::table('wilayah')->pluck('nama', 'id_wilayah');
        $baris = (clone $q)->with(['kategori', 'instansi'])->orderBy('tanggal_pengajuan')->get();

        return response()->streamDownload(function () use ($baris, $wilayah) {
            $f = fopen('php://output', 'w');
            fwrite($f, "\xEF\xBB\xBF");
            fputcsv($f, ['Nomor Tiket', 'Tanggal', 'Judul', 'Kategori', 'Instansi', 'Wilayah', 'Status', 'Tenggat']);
            foreach ($baris as $p) {
                fputcsv($f, [$p->nomor_tiket, $p->tanggal_pengajuan->format('Y-m-d'),
                    // cegah judul dibaca Excel sebagai rumus
                    preg_match('/^[=+\-@]/', $p->judul) ? "'".$p->judul : $p->judul, $p->kategori?->nama, $p->instansi?->nama, $wilayah[$p->id_wilayah] ?? '', $p->status, $p->tenggat?->format('Y-m-d')]);
            }
            fclose($f);
        }, 'laporan-pengaduan-'.now()->format('Ymd').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function monitoring(Request $request)
    {
        [$q] = $this->data($request, ['Pimpinan', 'Admin Provinsi']);
        $proses = "'Diverifikasi','Didistribusikan','Diproses','Menunggu Persetujuan','Menunggu Konfirmasi'";

        return Inertia::render('Monitoring', [
            'instansi' => $this->dashboard->perInstansi($q),
            'berjalan' => (clone $q)->join('instansi', 'instansi.id_instansi', '=', 'pengaduan.id_instansi')
                ->selectRaw("instansi.id_instansi AS id, COUNT(*) FILTER (WHERE status IN ($proses)) AS proses,
                    COUNT(*) FILTER (WHERE status = 'Menunggu Verifikasi') AS menunggu")
                ->groupBy('instansi.id_instansi')->get()->keyBy('id'),
        ]);
    }

    public function evaluasi(Request $request)
    {
        [$q] = $this->data($request, ['Pimpinan', 'Admin Provinsi']);
        $ids = (clone $q)->select('pengaduan.id_pengaduan');

        return Inertia::render('Evaluasi', [
            'rata' => round((float) DB::table('umpan_balik')->whereIn('id_pengaduan', $ids)->avg('nilai'), 1),
            'jumlah' => DB::table('umpan_balik')->whereIn('id_pengaduan', $ids)->count(),
            'sebaran' => DB::table('umpan_balik')->whereIn('id_pengaduan', $ids)->selectRaw('nilai, COUNT(*) AS jumlah')->groupBy('nilai')->pluck('jumlah', 'nilai'),
            'instansi' => DB::table('umpan_balik')->join('pengaduan', 'pengaduan.id_pengaduan', '=', 'umpan_balik.id_pengaduan')
                ->join('instansi', 'instansi.id_instansi', '=', 'pengaduan.id_instansi')->whereIn('pengaduan.id_pengaduan', $ids)
                ->selectRaw('instansi.id_instansi AS id, instansi.nama, COUNT(*) AS jumlah, ROUND(AVG(nilai)::numeric, 1) AS rata')
                ->groupBy('instansi.id_instansi', 'instansi.nama')->orderByDesc('rata')->get(),
            'komentar' => DB::table('umpan_balik')->join('pengaduan', 'pengaduan.id_pengaduan', '=', 'umpan_balik.id_pengaduan')
                ->whereIn('pengaduan.id_pengaduan', $ids)->whereNotNull('komentar')->where('komentar', '<>', '')
                ->orderByDesc('umpan_balik.waktu')->limit(8)->get(['id_umpan_balik as id', 'nomor_tiket', 'judul', 'nilai', 'komentar']),
        ]);
    }

    /** Periksa peran, lalu kembalikan query pengaduan yang boleh dilihat beserta filter tanggalnya. */
    private function data(Request $request, array $peran): array
    {
        abort_unless(in_array($request->user()->peran, $peran, true), 403);
        $filter = $request->validate(['dari' => 'nullable|date', 'sampai' => 'nullable|date']);
        $q = $this->pengaduan->untuk($request->user())
            ->when($filter['dari'] ?? null, fn ($w, $v) => $w->whereDate('tanggal_pengajuan', '>=', $v))
            ->when($filter['sampai'] ?? null, fn ($w, $v) => $w->whereDate('tanggal_pengajuan', '<=', $v));

        return [$q, array_filter($filter)];
    }
}

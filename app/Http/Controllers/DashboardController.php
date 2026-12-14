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

    public function lacak(Request $request)
    {
        $tiket = trim($request->string('tiket'));
        $p = $tiket ? $this->pengaduan->untuk($request->user())->where('nomor_tiket', $tiket)->first() : null;

        return $p ? redirect("/pengaduan/{$p->getKey()}") : Inertia::render('Lacak', ['tiket' => $tiket]);
    }
}

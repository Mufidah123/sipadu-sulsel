<?php

namespace App\Http\Controllers;

use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/** Daftar penugasan petugas untuk Admin Instansi. */
class PenugasanController extends Controller
{
    public function index(Request $request, PengaduanService $service)
    {
        abort_unless($request->user()->peran === 'Admin Instansi', 403);

        $rows = $service->untuk($request->user())->with('kategori')
            ->whereIn('status', ['Diverifikasi', 'Didistribusikan', 'Diproses'])
            ->leftJoin('penugasan', fn ($j) => $j->on('penugasan.id_pengaduan', '=', 'pengaduan.id_pengaduan')->where('penugasan.status_aktif', true))
            ->leftJoin('pengguna as petugas', 'petugas.id_pengguna', '=', 'penugasan.id_petugas')
            ->select('pengaduan.*', 'petugas.nama as nama_petugas')
            ->orderByRaw('(penugasan.id_penugasan IS NULL) DESC')->orderBy('pengaduan.tanggal_pengajuan')
            ->paginate(10)->through(fn ($p) => $p->ringkas() + [
                'petugas' => $p->nama_petugas,
                'tenggat' => $p->tenggat?->translatedFormat('d M Y'),
            ]);

        return Inertia::render('Penugasan', [
            'pengaduan' => $rows,
            'belum' => DB::table('pengaduan')->where('id_instansi', $request->user()->id_instansi)->where('status', 'Diverifikasi')->count(),
        ]);
    }
}

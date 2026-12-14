<?php

namespace App\Http\Controllers;

use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class KeberatanController extends Controller
{
    public function index(Request $request, PengaduanService $service)
    {
        $user = $request->user();
        abort_unless(in_array($user->peran, ['Masyarakat', 'Admin Provinsi']), 403);

        return Inertia::render('Keberatan', [
            'keberatan' => DB::table('keberatan')
                ->join('pengaduan', 'pengaduan.id_pengaduan', '=', 'keberatan.id_pengaduan')
                ->when($user->peran === 'Masyarakat', fn ($q) => $q->where('keberatan.id_pelapor', $user->getKey()))
                ->orderByDesc('waktu_pengajuan')
                ->get(['id_keberatan as id', 'nomor_tiket', 'alasan', 'keberatan.status', 'tanggapan']),
            'pilihan' => $user->peran === 'Masyarakat'
                ? $service->untuk($user)->get()->map(fn ($p) => [$p->getKey(), "{$p->nomor_tiket} - {$p->judul}"])
                : [],
        ]);
    }

    public function store(Request $request, PengaduanService $service)
    {
        abort_unless($request->user()->peran === 'Masyarakat', 403);
        $data = $request->validate(['id_pengaduan' => 'required|integer', 'alasan' => 'required|string|max:2000']);
        $service->untuk($request->user())->findOrFail($data['id_pengaduan']);
        DB::table('keberatan')->insert($data + ['id_pelapor' => $request->user()->getKey()]);

        return back();
    }

    public function tanggapi(Request $request, int $id)
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);
        DB::table('keberatan')->where('id_keberatan', $id)->update($request->validate([
            'status' => 'required|in:Diterima,Ditolak',
            'tanggapan' => 'required|string|max:2000',
        ]) + ['id_peninjau' => $request->user()->getKey(), 'waktu_pembaruan' => now()]);

        return back();
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use App\Services\DashboardService;
use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $dashboard, private PengaduanService $pengaduan) {}

    public function index(Request $request)
    {
        $semua = $this->pengaduan->untuk($request->user());
        $admin = $request->user()->peran === 'Admin Provinsi';
        $filter = $admin ? $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date',
            'opd' => 'nullable|integer',
        ]) : [];
        $q = (clone $semua)
            ->when($filter['dari'] ?? null, fn ($query, $v) => $query->whereDate('tanggal_pengajuan', '>=', $v))
            ->when($filter['sampai'] ?? null, fn ($query, $v) => $query->whereDate('tanggal_pengajuan', '<=', $v));

        return Inertia::render($admin ? 'AdminProvinsi/Dashboard' : 'Dashboard', [
            ...($admin ? $this->dashboard->provinsi($semua, $q, isset($filter['opd']) ? (int) $filter['opd'] : null) + [
                'filter' => (object) $filter,
                'opd' => Instansi::orderBy('nama')->get()->map(fn ($i) => [$i->getKey(), $i->nama]),
            ] : []),
            'ringkasan' => $this->dashboard->ringkasan($q),
            'statistik' => $this->dashboard->statistik($q),
            'terbaru' => (clone $q)->with(['instansi', 'kategori'])->latest('tanggal_pengajuan')->limit(5)->get()->map(fn ($p) => $p->ringkas()),
        ]);
    }

    public function statistik(Request $request)
    {
        abort_unless(in_array($request->user()->peran, ['Pimpinan', 'Admin Provinsi']), 403);

        return Inertia::render('Statistik', ['statistik' => $this->dashboard->statistik($this->pengaduan->untuk($request->user()))]);
    }

    public function lacak(Request $request)
    {
        $tiket = trim($request->string('tiket'));
        $p = $tiket ? $this->pengaduan->untuk($request->user())->where('nomor_tiket', $tiket)->first() : null;

        return $p ? redirect("/pengaduan/{$p->getKey()}") : Inertia::render('Lacak', ['tiket' => $tiket]);
    }
}

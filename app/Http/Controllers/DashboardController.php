<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $dashboard, private PengaduanService $pengaduan) {}

    public function index(Request $request)
    {
        $q = $this->pengaduan->untuk($request->user());

        $admin = $request->user()->peran === 'Admin Provinsi';

        return Inertia::render($admin ? 'AdminProvinsi/Dashboard' : 'Dashboard', [
            ...($admin ? $this->dashboard->provinsi($q) : []),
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

<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InstansiController extends Controller
{
    public function index(Request $request)
    {
        $this->khususAdmin($request);

        return Inertia::render('AdminProvinsi/Instansi', [
            'instansi' => Instansi::orderBy('nama')
                ->selectRaw("instansi.*, (SELECT COUNT(*) FROM pengguna WHERE pengguna.id_instansi = instansi.id_instansi AND peran = 'Petugas') AS petugas")
                ->get()
                ->map(fn ($i) => [...$i->only('nama', 'singkatan', 'email', 'telepon', 'status_aktif', 'petugas'), 'id' => $i->id_instansi]),
        ]);
    }

    public function store(Request $request)
    {
        $this->khususAdmin($request);

        Instansi::forceCreate($request->validate([
            'nama' => 'required|string|max:150|unique:instansi,nama',
            'singkatan' => 'nullable|string|max:30|unique:instansi,singkatan',
            'email' => 'nullable|email|max:100',
            'telepon' => ['nullable', 'regex:/^\+?[0-9]{8,15}$/'],
        ]));

        return back();
    }

    public function update(Request $request, Instansi $instansi)
    {
        $this->khususAdmin($request);
        $id = $instansi->getKey();

        $instansi->forceFill($request->validate([
            'nama' => "required|string|max:150|unique:instansi,nama,$id,id_instansi",
            'singkatan' => "nullable|string|max:30|unique:instansi,singkatan,$id,id_instansi",
            'email' => 'nullable|email|max:100',
            'telepon' => ['nullable', 'regex:/^\+?[0-9]{8,15}$/'],
        ]))->save();

        return back();
    }

    public function destroy(Request $request, Instansi $instansi)
    {
        $this->khususAdmin($request);

        if (DB::table('pengaduan')->where('id_instansi', $instansi->getKey())->exists()) {
            return back()->withErrors(['hapus' => 'OPD ini sudah punya pengaduan, nonaktifkan saja.']);
        }

        return $this->hapus($instansi);
    }

    public function toggle(Request $request, Instansi $instansi)
    {
        $this->khususAdmin($request);
        $instansi->forceFill(['status_aktif' => ! $instansi->status_aktif])->save();

        return back();
    }

    private function khususAdmin(Request $request): void
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);
    }
}

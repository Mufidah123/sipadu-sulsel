<?php

namespace App\Http\Controllers;

use App\Models\Kategori;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReferensiController extends Controller
{
    public function kategori(Request $request)
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);

        return Inertia::render('AdminProvinsi/Kategori', [
            'kategori' => Kategori::orderBy('nama')->get()->map(fn ($k) => ['id' => $k->getKey(), ...$k->only('nama', 'deskripsi')]),
        ]);
    }

    public function simpanKategori(Request $request)
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);

        Kategori::forceCreate($request->validate([
            'nama' => 'required|string|max:100|unique:kategori,nama',
            'deskripsi' => 'nullable|string',
        ]));

        return back();
    }

    public function notifikasi(Request $request)
    {
        $milik = DB::table('notifikasi')->where('id_penerima', $request->user()->getKey());
        $data = (clone $milik)->orderByDesc('waktu')->limit(50)->get();
        $milik->update(['sudah_dibaca' => true]);

        return Inertia::render('Notifikasi', ['notifikasi' => $data]);
    }
}

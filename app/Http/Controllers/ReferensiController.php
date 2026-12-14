<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use App\Models\Kategori;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReferensiController extends Controller
{
    public function kategori(Request $request)
    {
        $this->khususAdmin($request);
        $penanggung = DB::table('kategori_instansi')->pluck('id_instansi', 'id_kategori');

        return Inertia::render('AdminProvinsi/Kategori', [
            'kategori' => Kategori::orderBy('nama')->get()->map(fn ($k) => [
                'id' => $k->getKey(),
                ...$k->only('nama', 'deskripsi'),
                'id_instansi' => $penanggung[$k->getKey()] ?? null,
            ]),
            'instansi' => Instansi::where('status_aktif', true)->get()->map(fn ($i) => [$i->getKey(), $i->nama]),
        ]);
    }

    public function simpanKategori(Request $request, ?Kategori $kategori = null)
    {
        $this->khususAdmin($request);
        $kategori ??= new Kategori;

        $data = $request->validate([
            'nama' => 'required|string|max:100|unique:kategori,nama,'.($kategori->getKey() ?? 'NULL').',id_kategori',
            'deskripsi' => 'nullable|string',
            'id_instansi' => 'nullable|exists:instansi,id_instansi',
        ]);

        DB::transaction(function () use ($kategori, $data) {
            $kategori->forceFill(collect($data)->except('id_instansi')->all())->save();
            DB::table('kategori_instansi')->where('id_kategori', $kategori->getKey())->delete();

            if (! empty($data['id_instansi'])) {
                DB::table('kategori_instansi')->insert(['id_kategori' => $kategori->getKey(), 'id_instansi' => $data['id_instansi']]);
            }
        });

        return back();
    }

    public function hapusKategori(Request $request, Kategori $kategori)
    {
        $this->khususAdmin($request);

        return $this->hapus($kategori);
    }

    private function khususAdmin(Request $request): void
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);
    }

    public function notifikasi(Request $request)
    {
        $milik = DB::table('notifikasi')->where('id_penerima', $request->user()->getKey());
        $data = (clone $milik)->orderByDesc('waktu')->limit(50)->get();
        $milik->update(['sudah_dibaca' => true]);

        return Inertia::render('Notifikasi', ['notifikasi' => $data]);
    }
}

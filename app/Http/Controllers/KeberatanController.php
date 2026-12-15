<?php

namespace App\Http\Controllers;

use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class KeberatanController extends Controller
{
    /** Keberatan hanya untuk pengaduan yang sudah berakhir, satu kali per pengaduan. */
    private const STATUS_BOLEH = ['Selesai', 'Ditolak'];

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
            'lampiran' => DB::table('lampiran')->whereNotNull('id_keberatan')->get(['id_lampiran', 'nama_berkas', 'id_keberatan']),
            'pilihan' => $user->peran === 'Masyarakat'
                ? $service->untuk($user)
                    ->whereIn('status', self::STATUS_BOLEH)
                    ->whereNotIn('id_pengaduan', DB::table('keberatan')->select('id_pengaduan'))
                    ->get()->map(fn ($p) => [$p->getKey(), "{$p->nomor_tiket} - {$p->judul}"])
                : [],
        ]);
    }

    public function store(Request $request, PengaduanService $service)
    {
        abort_unless($request->user()->peran === 'Masyarakat', 403);
        $data = $request->validate(['id_pengaduan' => 'required|integer', 'alasan' => 'required|string|max:2000', 'berkas' => InteraksiController::aturanBerkas()]);
        unset($data['berkas']);
        $id = DB::transaction(function () use ($request, $service, $data) {
            // baris dikunci agar klik ganda tidak membuat dua keberatan
            $p = $service->untuk($request->user())->lockForUpdate()->findOrFail($data['id_pengaduan']);

            if (! in_array($p->status, self::STATUS_BOLEH)) {
                throw ValidationException::withMessages(['id_pengaduan' => 'Keberatan hanya untuk pengaduan yang selesai atau ditolak.']);
            }
            if (DB::table('keberatan')->where('id_pengaduan', $p->getKey())->exists()) {
                throw ValidationException::withMessages(['id_pengaduan' => 'Pengaduan ini sudah pernah diajukan keberatan.']);
            }

            return DB::table('keberatan')->insertGetId($data + ['id_pelapor' => $request->user()->getKey()], 'id_keberatan');
        });

        if ($request->hasFile('berkas')) {
            InteraksiController::simpanBerkas($request->file('berkas'), $id, 'id_keberatan');
        }

        return back();
    }

    public function tanggapi(Request $request, int $id, PengaduanService $service)
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);
        $data = $request->validate([
            'status' => 'required|in:Diterima,Ditolak',
            'tanggapan' => 'required|string|max:2000',
        ]);

        // keputusan dan pembukaan kembali harus berhasil bersama
        DB::transaction(function () use ($request, $service, $data, $id) {
            $diubah = DB::table('keberatan')->where('id_keberatan', $id)->where('status', 'Diajukan')
                ->update($data + ['id_peninjau' => $request->user()->getKey(), 'waktu_pembaruan' => now()]);
            abort_unless($diubah, 403, 'Keberatan ini sudah ditanggapi.');

            if ($data['status'] === 'Diterima') {
                $idPengaduan = DB::table('keberatan')->where('id_keberatan', $id)->value('id_pengaduan');
                $service->bukaKembali($request->user(), \App\Models\Pengaduan::findOrFail($idPengaduan));
            }
        });

        return back();
    }
}

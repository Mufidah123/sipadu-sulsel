<?php

namespace App\Http\Controllers;

use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class InteraksiController extends Controller
{
    public const ATURAN_BERKAS = 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048';

    public function __construct(private PengaduanService $service) {}

    public static function simpanBerkas(UploadedFile $berkas, int $idPengaduan): void
    {
        DB::table('lampiran')->insert([
            'id_pengaduan' => $idPengaduan,
            'nama_berkas' => $berkas->getClientOriginalName(),
            'jalur_penyimpanan' => $berkas->store('lampiran', 'local'),
            'tipe' => $berkas->getMimeType(),
            'ukuran' => $berkas->getSize(),
        ]);
    }

    public function lampiran(Request $request, int $id)
    {
        $this->pengaduan($request, $id);
        $request->validate(['berkas' => 'required|'.self::ATURAN_BERKAS]);
        self::simpanBerkas($request->file('berkas'), $id);

        return back();
    }

    public function unduh(Request $request, int $id)
    {
        $l = DB::table('lampiran')->where('id_lampiran', $id)->first();
        abort_unless($l && $l->id_pengaduan, 404);
        $this->pengaduan($request, $l->id_pengaduan);

        return Storage::disk('local')->download($l->jalur_penyimpanan, $l->nama_berkas);
    }

    public function tanggapan(Request $request, int $id)
    {
        $this->pengaduan($request, $id);
        $data = $request->validate(['isi' => 'required|string|max:2000', 'jenis' => 'nullable|in:Publik,Internal']);

        if ($request->user()->peran === 'Masyarakat' || empty($data['jenis'])) {
            $data['jenis'] = 'Publik';
        }

        DB::table('tanggapan')->insert($data + ['id_pengaduan' => $id, 'id_penulis' => $request->user()->getKey()]);

        return back();
    }

    public function umpanBalik(Request $request, int $id)
    {
        $p = $this->pengaduan($request, $id);
        abort_unless($request->user()->peran === 'Masyarakat' && $p->status === 'Selesai', 403);

        DB::table('umpan_balik')->updateOrInsert(['id_pengaduan' => $id], $request->validate([
            'nilai' => 'required|integer|between:1,5',
            'komentar' => 'nullable|string|max:1000',
        ]));

        return back();
    }

    /** 404 jika pengaduan bukan hak user. */
    private function pengaduan(Request $request, int $id)
    {
        return $this->service->untuk($request->user())->findOrFail($id);
    }
}

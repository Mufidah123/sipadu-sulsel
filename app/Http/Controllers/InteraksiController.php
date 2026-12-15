<?php

namespace App\Http\Controllers;

use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class InteraksiController extends Controller
{
    /** Foto maks. 5 MB, PDF maks. 10 MB (BR-08). */
    public static function aturanBerkas(string $awal = 'nullable'): array
    {
        return [$awal, 'file', 'mimes:jpg,jpeg,png,pdf', 'max:10240', function ($attr, $file, $fail) {
            if ($file->getMimeType() !== 'application/pdf' && $file->getSize() > 5 * 1024 * 1024) {
                $fail('Ukuran foto maksimal 5 MB.');
            }
        }];
    }

    public function __construct(private PengaduanService $service) {}

    public static function simpanBerkas(UploadedFile $berkas, int $id, string $kolom = 'id_pengaduan'): void
    {
        DB::table('lampiran')->insert([
            $kolom => $id,
            'nama_berkas' => $berkas->getClientOriginalName(),
            'jalur_penyimpanan' => $berkas->store('lampiran', 'local'),
            'tipe' => $berkas->getMimeType(),
            'ukuran' => $berkas->getSize(),
        ]);
    }

    public function lampiran(Request $request, int $id)
    {
        abort_if($request->user()->peran === 'Pimpinan', 403);
        $this->pengaduan($request, $id);
        $request->validate(['berkas' => self::aturanBerkas('required')]);
        self::simpanBerkas($request->file('berkas'), $id);

        return back();
    }

    public function unduh(Request $request, int $id)
    {
        $l = DB::table('lampiran')->where('id_lampiran', $id)->first();
        abort_unless($l, 404);

        if ($l->id_keberatan) {
            $k = DB::table('keberatan')->where('id_keberatan', $l->id_keberatan)->first();
            abort_unless($request->user()->peran === 'Admin Provinsi' || $k->id_pelapor == $request->user()->getKey(), 403);
        } else {
            $t = $l->id_tanggapan ? DB::table('tanggapan')->where('id_tanggapan', $l->id_tanggapan)->first() : null;
            abort_if($t && $t->jenis === 'Internal' && $request->user()->peran === 'Masyarakat', 403);
            $this->pengaduan($request, $t->id_pengaduan ?? $l->id_pengaduan);
        }

        return Storage::disk('local')->download($l->jalur_penyimpanan, $l->nama_berkas);
    }

    public function tanggapan(Request $request, int $id)
    {
        abort_if($request->user()->peran === 'Pimpinan', 403);
        $this->pengaduan($request, $id);
        $data = $request->validate(['isi' => 'required|string|max:2000', 'jenis' => 'nullable|in:Publik,Internal', 'berkas' => self::aturanBerkas()]);
        unset($data['berkas']);

        if ($request->user()->peran === 'Masyarakat' || empty($data['jenis'])) {
            $data['jenis'] = 'Publik';
        }

        $idTanggapan = DB::table('tanggapan')->insertGetId($data + ['id_pengaduan' => $id, 'id_penulis' => $request->user()->getKey()], 'id_tanggapan');

        if ($data['jenis'] === 'Publik' && $request->user()->peran !== 'Masyarakat') {
            $this->service->beriTahuPelapor($this->pengaduan($request, $id));
        }

        if ($request->hasFile('berkas')) {
            self::simpanBerkas($request->file('berkas'), $idTanggapan, 'id_tanggapan');
        }

        return back();
    }

    public function prioritas(Request $request, int $id)
    {
        abort_unless(in_array($request->user()->peran, ['Admin Provinsi', 'Admin Instansi']), 403);
        $this->pengaduan($request, $id)->forceFill(
            $request->validate(['prioritas' => 'required|in:Rendah,Sedang,Tinggi'])
        )->save();

        return back();
    }

    /** Petugas memperbarui persentase progres selama pengaduan berstatus Diproses. */
    public function progres(Request $request, int $id)
    {
        abort_unless($request->user()->peran === 'Petugas', 403);
        $p = $this->pengaduan($request, $id);
        abort_unless($p->status === 'Diproses', 403);

        $p->forceFill($request->validate(['progres' => 'required|integer|between:0,99']))->save();
        \App\Support\Log::catat($request->user()->getKey(), "Progres {$p->progres}%", $p->nomor_tiket);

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

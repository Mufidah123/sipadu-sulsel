<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use App\Models\Kategori;
use App\Models\User;
use App\Services\PengaduanService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PengaduanController extends Controller
{
    public function __construct(private PengaduanService $service) {}

    public function index(Request $request)
    {
        $cari = $request->string('cari')->toString();

        return Inertia::render('Pengaduan/Index', [
            'cari' => $cari,
            'pengaduan' => $this->service->untuk($request->user())
                ->when($cari, fn ($q) => $q->where(fn ($w) => $w->where('nomor_tiket', 'ilike', "%$cari%")->orWhere('judul', 'ilike', "%$cari%")))
                ->latest('tanggal_pengajuan')->get()
                ->map(fn ($p) => ['id' => $p->getKey(), ...$p->only('nomor_tiket', 'judul', 'status', 'prioritas')]),
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()->peran === 'Masyarakat', 403);

        return Inertia::render('Pengaduan/Create', [
            'kategori' => Kategori::where('status_aktif', true)->get()->map(fn ($k) => [$k->getKey(), $k->nama]),
            'wilayah' => DB::table('wilayah')->where('tingkat', 'Kabupaten/Kota')->orderBy('nama')->get()->map(fn ($w) => [$w->id_wilayah, $w->nama]),
        ]);
    }

    public function store(Request $request)
    {
        abort_unless($request->user()->peran === 'Masyarakat', 403);

        $p = $this->service->buat($request->user(), $request->validate([
            'judul' => 'required|string|max:200',
            'uraian' => 'required|string',
            'alamat_lokasi' => 'nullable|string|max:255',
            'id_kategori' => 'required|exists:kategori,id_kategori',
            'id_wilayah' => 'required|exists:wilayah,id_wilayah',
        ]));

        return redirect("/pengaduan/{$p->getKey()}");
    }

    public function show(Request $request, int $id)
    {
        $user = $request->user();
        $p = $this->service->untuk($user)->with(['kategori', 'instansi'])->findOrFail($id);

        return Inertia::render('Pengaduan/Show', [
            'pengaduan' => [
                'id' => $p->getKey(),
                ...$p->only('nomor_tiket', 'judul', 'uraian', 'alamat_lokasi', 'status'),
                'kategori' => $p->kategori?->nama,
                'instansi' => $p->instansi?->nama,
            ],
            'riwayat' => DB::table('riwayat_status')->where('id_pengaduan', $id)->orderBy('id_riwayat')->get(),
            'aksi' => $this->service->aksiTersedia($user, $p),
            'instansi' => Instansi::where('status_aktif', true)->get()->map(fn ($i) => [$i->getKey(), $i->nama]),
            'petugas' => User::where('peran', 'Petugas')->where('id_instansi', $p->id_instansi)->where('status_aktif', true)
                ->get()->map(fn ($u) => [$u->getKey(), $u->nama]),
        ]);
    }

    public function aksi(Request $request, int $id)
    {
        $user = $request->user();
        $p = $this->service->untuk($user)->findOrFail($id);
        $aksi = $request->input('aksi');
        abort_unless(in_array($aksi, $this->service->aksiTersedia($user, $p), true), 403);

        $this->service->jalankan($user, $p, $aksi, $request->validate([
            'catatan' => 'nullable|string|max:1000',
            'id_instansi' => $aksi === 'distribusi' ? 'required|exists:instansi,id_instansi' : 'exclude',
            'id_petugas' => $aksi === 'tugaskan'
                ? "required|exists:pengguna,id_pengguna,peran,Petugas,id_instansi,{$p->id_instansi}"
                : 'exclude',
        ]));

        return back();
    }
}

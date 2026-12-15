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
    private const KELOMPOK = [
        'Diproses' => ['Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Persetujuan'],
        'Menunggu' => ['Menunggu Verifikasi', 'Menunggu Konfirmasi'],
        'Selesai' => ['Selesai'],
    ];

    public function __construct(private PengaduanService $service) {}

    /** Tampilan siap pakai untuk menu sidebar: pengaduan berjalan dan riwayat selesai. */
    private const TAMPIL = [
        'diproses' => ['Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Persetujuan', 'Menunggu Konfirmasi'],
        'riwayat' => ['Selesai', 'Ditolak', 'Dibatalkan'],
    ];

    public function index(Request $request, ?string $tampil = null)
    {
        $cari = $request->string('cari')->toString();

        $filter = $request->only('cari', 'status', 'dari', 'sampai', 'kelompok');
        $dasar = $this->service->untuk($request->user());
        $request->validate(['dari' => 'nullable|date', 'sampai' => 'nullable|date']);

        return Inertia::render('Pengaduan/Index', [
            'tampil' => $tampil,
            'filter' => (object) $filter,
            'tab' => $tampil ? [] : collect(['Semua' => (clone $dasar)->count()])
                ->merge(collect(self::KELOMPOK)->map(fn ($status) => (clone $dasar)->whereIn('status', $status)->count())),
            'pengaduan' => (clone $dasar)->with('instansi')
                ->when(self::TAMPIL[$tampil] ?? null, fn ($q, $v) => $q->whereIn('status', $v))
                ->when(self::KELOMPOK[$filter['kelompok'] ?? ''] ?? null, fn ($q, $v) => $q->whereIn('status', $v))
                ->when($cari, fn ($q) => $q->where(fn ($w) => $w->where('nomor_tiket', 'ilike', "%$cari%")->orWhere('judul', 'ilike', "%$cari%")))
                
                ->when($filter['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
                ->when($filter['dari'] ?? null, fn ($q, $v) => $q->whereDate('tanggal_pengajuan', '>=', $v))
                ->when($filter['sampai'] ?? null, fn ($q, $v) => $q->whereDate('tanggal_pengajuan', '<=', $v))
                ->latest('tanggal_pengajuan')->paginate(10)->withQueryString()
                ->through(fn ($p) => $p->ringkas()),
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

        $data = $request->validate([
            'judul' => 'required|string|max:200',
            'uraian' => 'required|string',
            'alamat_lokasi' => 'nullable|string|max:255',
            'id_kategori' => 'required|exists:kategori,id_kategori,status_aktif,true',
            'id_wilayah' => 'required|exists:wilayah,id_wilayah',
            'berkas' => InteraksiController::ATURAN_BERKAS,
        ]);
        $p = $this->service->buat($request->user(), collect($data)->except('berkas')->all());

        if ($request->hasFile('berkas')) {
            InteraksiController::simpanBerkas($request->file('berkas'), $p->getKey());
        }

        return redirect("/pengaduan/{$p->getKey()}");
    }

    public function show(Request $request, int $id)
    {
        $user = $request->user();
        $p = $this->service->untuk($user)->with(['kategori', 'instansi'])->findOrFail($id);

        return Inertia::render('Pengaduan/Show', [
            'pengaduan' => [
                'id' => $p->getKey(),
                ...$p->only('nomor_tiket', 'judul', 'uraian', 'alamat_lokasi', 'status', 'prioritas'),
                'kategori' => $p->kategori?->nama,
                'tenggat' => $p->tenggat?->translatedFormat('d M Y'),
                'terlambat' => $p->terlambat(),
                'instansi' => $p->instansi?->nama,
                'wilayah' => DB::table('wilayah')->where('id_wilayah', $p->id_wilayah)->value('nama'),
                'tanggal' => $p->tanggal_pengajuan->translatedFormat('d M Y'),
            ],
            'riwayat' => DB::table('riwayat_status')->where('id_pengaduan', $id)->orderBy('id_riwayat')->get(),
            'aksi' => $this->service->aksiTersedia($user, $p),
            'penugasan' => DB::table('penugasan')
                ->join('pengguna as petugas', 'petugas.id_pengguna', '=', 'id_petugas')
                ->join('pengguna as penugas', 'penugas.id_pengguna', '=', 'id_penugas')
                ->where('id_pengaduan', $id)->where('penugasan.status_aktif', true)
                ->first(['petugas.nama as petugas', 'penugas.nama as penugas']),
            'lampiran' => DB::table('lampiran')->where('id_pengaduan', $id)->get(['id_lampiran', 'nama_berkas']),
            'lampiranTanggapan' => DB::table('lampiran')->join('tanggapan', 'tanggapan.id_tanggapan', '=', 'lampiran.id_tanggapan')
                ->where('tanggapan.id_pengaduan', $id)
                ->when($user->peran === 'Masyarakat', fn ($q) => $q->where('jenis', 'Publik'))->get(['id_lampiran', 'nama_berkas', 'lampiran.id_tanggapan']),
            'tanggapan' => DB::table('tanggapan')->join('pengguna', 'id_pengguna', '=', 'id_penulis')
                ->where('id_pengaduan', $id)
                ->when($user->peran === 'Masyarakat', fn ($q) => $q->where('jenis', 'Publik'))
                ->orderBy('waktu')->get(['id_tanggapan', 'nama', 'isi', 'jenis', 'waktu']),
            'umpanBalik' => DB::table('umpan_balik')->where('id_pengaduan', $id)->first(),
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
            'catatan' => (in_array($aksi, ['tolak', 'kembalikan', 'alihkan', 'perbaiki']) ? 'required' : 'nullable').'|string|max:1000',
            'id_instansi' => $aksi === 'distribusi' ? 'required|exists:instansi,id_instansi,status_aktif,true' : 'exclude',
            'tenggat' => $aksi === 'tugaskan' ? 'required|date|after_or_equal:today' : 'exclude',
            'id_petugas' => $aksi === 'tugaskan'
                ? "required|exists:pengguna,id_pengguna,peran,Petugas,id_instansi,{$p->id_instansi},status_aktif,true"
                : 'exclude',
        ]));

        return back();
    }
}

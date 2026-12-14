<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class DashboardService
{
    private const PROSES = ['Diverifikasi', 'Didistribusikan', 'Diproses', 'Menunggu Konfirmasi'];

    public function ringkasan($q): array
    {
        return [
            'total' => (clone $q)->count(),
            'selesai' => (clone $q)->where('status', 'Selesai')->count(),
            'proses' => (clone $q)->whereIn('status', self::PROSES)->count(),
            'menunggu' => (clone $q)->where('status', 'Menunggu Verifikasi')->count(),
        ];
    }

    /** Data tambahan untuk dashboard Admin Provinsi. */
    public function provinsi($q, $disaring, ?int $opd): array
    {
        $proses = "'".implode("','", self::PROSES)."'";
        $hitung = "COUNT(*) AS total,
            COUNT(*) FILTER (WHERE status = 'Selesai') AS selesai,
            COUNT(*) FILTER (WHERE status IN ($proses)) AS proses,
            COUNT(*) FILTER (WHERE status = 'Menunggu Verifikasi') AS menunggu";

        $ada = (clone $q)->where('tanggal_pengajuan', '>=', now()->startOfMonth()->subMonths(5))
            ->selectRaw("to_char(tanggal_pengajuan, 'YYYY-MM') AS bulan, $hitung")
            ->groupByRaw('1')->get()->keyBy('bulan');

        // bulan tanpa pengaduan tetap tampil dengan nilai 0
        $tren = collect(range(5, 0))->map(function ($mundur) use ($ada) {
            $bulan = now()->startOfMonth()->subMonths($mundur);
            $baris = $ada->get($bulan->format('Y-m'));

            return [
                'nama' => $bulan->translatedFormat('M'),
                'total' => (int) ($baris->total ?? 0),
                'selesai' => (int) ($baris->selesai ?? 0),
                'proses' => (int) ($baris->proses ?? 0),
                'menunggu' => (int) ($baris->menunggu ?? 0),
            ];
        });

        // panel kinerja bisa disaring per OPD
        $kinerja = (clone $disaring)->when($opd, fn ($query) => $query->where('pengaduan.id_instansi', $opd));
        $ids = (clone $kinerja)->select('id_pengaduan');

        $hari = DB::query()->fromSub(
            DB::table('riwayat_status')->whereNotNull('status_lama')->whereIn('id_pengaduan', $ids)
                ->selectRaw('id_pengaduan, MIN(waktu) AS waktu')->groupBy('id_pengaduan'), 'r'
        )->join('pengaduan as p', 'p.id_pengaduan', '=', 'r.id_pengaduan')
            ->selectRaw('AVG(EXTRACT(EPOCH FROM (r.waktu - p.tanggal_pengajuan))) / 86400 AS hari')->value('hari');

        $selesai = (clone $kinerja)->where('status', 'Selesai')->whereNotNull('tenggat');
        $jumlah = (clone $selesai)->count();
        $tepat = (clone $selesai)->whereRaw("(SELECT MAX(waktu) FROM riwayat_status r
            WHERE r.id_pengaduan = pengaduan.id_pengaduan AND r.status_baru = 'Menunggu Konfirmasi')::date <= tenggat")->count();

        $total = (clone $kinerja)->count();

        return [
            'tren' => $tren,
            'terlambat' => (clone $disaring)->terlambat()->count(),
            'kinerja' => [
                'persen' => $total ? round((clone $kinerja)->where('status', 'Selesai')->count() / $total * 100) : 0,
                'hari' => $hari === null ? null : round($hari, 1),
                'terlambat' => (clone $kinerja)->terlambat()->count(),
                'sesuaiTenggat' => $jumlah ? round($tepat / $jumlah * 100) : null,
            ],
        ];
    }

    public function statistik($q): array
    {
        $hitung = fn ($query, string $label) => $query->selectRaw("$label AS nama, COUNT(*) AS jumlah")->groupByRaw('1')->orderBy('nama')->get();

        return [
            'Per status' => $hitung(clone $q, 'status'),
            'Per kategori' => $hitung((clone $q)->join('kategori', 'kategori.id_kategori', '=', 'pengaduan.id_kategori'), 'kategori.nama'),
            'Per OPD' => $hitung((clone $q)->join('instansi', 'instansi.id_instansi', '=', 'pengaduan.id_instansi'), 'instansi.singkatan'),
            'Per bulan' => $hitung(clone $q, "to_char(tanggal_pengajuan, 'YYYY-MM')"),
        ];
    }
}

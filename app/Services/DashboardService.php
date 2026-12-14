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
    public function provinsi($q): array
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

        $respons = DB::selectOne('SELECT AVG(EXTRACT(EPOCH FROM (r.waktu - p.tanggal_pengajuan))) / 86400 AS hari
            FROM pengaduan p
            JOIN (SELECT id_pengaduan, MIN(waktu) AS waktu FROM riwayat_status WHERE status_lama IS NOT NULL GROUP BY 1) r
            USING (id_pengaduan)');

        return [
            'tren' => $tren,
            'hariRespons' => $respons->hari === null ? null : round($respons->hari, 1),
            'ditolak' => (clone $q)->where('status', 'Ditolak')->count(),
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

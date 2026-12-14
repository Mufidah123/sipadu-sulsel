<?php

namespace App\Services;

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

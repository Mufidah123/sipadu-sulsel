<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class Log
{
    public static function catat(?int $pengguna, string $aksi, string $objek): void
    {
        DB::table('log_aktivitas')->insert(['id_pengguna' => $pengguna, 'aksi' => $aksi, 'objek' => $objek, 'alamat_ip' => request()->ip()]);
    }
}

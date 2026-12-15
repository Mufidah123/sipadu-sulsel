<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;

abstract class TestCase extends BaseTestCase
{
    private static bool $skemaSiap = false;

    /**
     * Skema dan data contoh dimuat dari file SQL proyek, sekali per proses tes.
     * Hanya berjalan pada database yang namanya berakhiran "_test".
     */
    protected function setUp(): void
    {
        parent::setUp();

        if (self::$skemaSiap) {
            return;
        }

        $nama = (string) config('database.connections.'.config('database.default').'.database');
        if (! str_ends_with($nama, '_test')) {
            $this->fail("Tes hanya boleh memakai database berakhiran _test, bukan '$nama'. Atur DB_DATABASE di .env.testing.");
        }

        // Dimuat lewat koneksi terpisah: transaksi tes sudah terbuka di koneksi utama,
        // sedangkan file SQL punya BEGIN/COMMIT sendiri.
        $skema = DB::connectUsing('skema_tes', config('database.connections.'.config('database.default')), true);

        if (! $skema->getSchemaBuilder()->hasTable('pengguna')) {
            $skema->unprepared(file_get_contents(glob(base_path('database/*.sql'))[0]));
        }

        self::$skemaSiap = true;
    }
}

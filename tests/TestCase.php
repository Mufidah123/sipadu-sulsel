<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        if (
            app()->environment('testing') &&
            config('database.default') === 'sqlite' &&
            !Schema::hasTable('pengguna')
        ) {
            Schema::create('pengguna', function (Blueprint $table) {
                $table->increments('id_pengguna');
                $table->string('nama', 100);
                $table->string('email', 100)->unique();
                $table->char('nik', 16)->nullable()->unique();
                $table->string('telepon', 20)->nullable();
                $table->text('kata_sandi_hash');
                $table->string('peran', 30);
                $table->unsignedInteger('id_instansi')->nullable();
                $table->boolean('status_aktif')->default(true);
                $table->timestamp('dibuat_pada')->useCurrent();
                $table->timestamp('diperbarui_pada')->useCurrent();
            });
        }
    }
}

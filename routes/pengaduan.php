<?php

use App\Http\Controllers\AkunController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KeberatanController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\InstansiController;
use App\Http\Controllers\PengaduanController;
use App\Http\Controllers\ReferensiController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::controller(PengaduanController::class)->prefix('pengaduan')->group(function () {
        Route::get('/', 'index');
        Route::get('/diproses', 'index')->defaults('tampil', 'diproses');
        Route::get('/riwayat', 'index')->defaults('tampil', 'riwayat');
        Route::get('/buat', 'create');
        Route::patch('/{id}/kategori', 'kategori')->whereNumber('id');
        Route::post('/', 'store');
        Route::get('/{id}', 'show')->whereNumber('id');
        Route::post('/{id}/aksi', 'aksi')->whereNumber('id');
    });
    Route::controller(\App\Http\Controllers\InteraksiController::class)->group(function () {
        Route::post('/pengaduan/{id}/tanggapan', 'tanggapan')->whereNumber('id');
        Route::patch('/pengaduan/{id}/prioritas', 'prioritas')->whereNumber('id');
        Route::patch('/pengaduan/{id}/progres', 'progres')->whereNumber('id');
        Route::post('/pengaduan/{id}/lampiran', 'lampiran')->whereNumber('id');
        Route::post('/pengaduan/{id}/umpan-balik', 'umpanBalik')->whereNumber('id');
        Route::get('/lampiran/{id}', 'unduh')->whereNumber('id');
    });
    Route::get('/peta', [PengaduanController::class, 'peta']);
    Route::get('/notifikasi', [ReferensiController::class, 'notifikasi']);

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/statistik', [DashboardController::class, 'statistik']);
    Route::get('/statistik/unduh', [DashboardController::class, 'unduh']);
    Route::get('/lacak', [DashboardController::class, 'lacak']);
    Route::inertia('/bantuan', 'Bantuan');
    Route::get('/penugasan', [\App\Http\Controllers\PenugasanController::class, 'index']);
    Route::controller(\App\Http\Controllers\PetugasController::class)->prefix('petugas')->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::put('/{user}', 'update');
        Route::patch('/{user}', 'toggle');
        Route::delete('/{user}', 'destroy');
    });
    Route::controller(\App\Http\Controllers\LaporanController::class)->group(function () {
        Route::get('/laporan', 'index');
        Route::get('/laporan/unduh', 'unduh');
        Route::get('/monitoring', 'monitoring');
        Route::get('/evaluasi', 'evaluasi');
    });
    Route::get('/profil', [ProfilController::class, 'index']);
    Route::patch('/profil', [ProfilController::class, 'update']);
    Route::put('/profil/sandi', [ProfilController::class, 'sandi']);
    Route::get('/keberatan', [KeberatanController::class, 'index']);
    Route::post('/keberatan', [KeberatanController::class, 'store']);
    Route::patch('/keberatan/{id}', [KeberatanController::class, 'tanggapi']);

    Route::prefix('admin-provinsi')->group(function () {
        Route::get('/akun', [AkunController::class, 'index']);
        Route::post('/akun', [AkunController::class, 'store']);
        Route::patch('/akun/{user}', [AkunController::class, 'toggle']);
        Route::get('/opd', [InstansiController::class, 'index']);
        Route::post('/opd', [InstansiController::class, 'store']);
        Route::patch('/opd/{instansi}', [InstansiController::class, 'toggle']);
        Route::put('/opd/{instansi}', [InstansiController::class, 'update']);
        Route::delete('/opd/{instansi}', [InstansiController::class, 'destroy']);
        Route::put('/akun/{user}', [AkunController::class, 'update']);
        Route::delete('/akun/{user}', [AkunController::class, 'destroy']);
        Route::put('/kategori/{kategori}', [ReferensiController::class, 'simpanKategori']);
        Route::delete('/kategori/{kategori}', [ReferensiController::class, 'hapusKategori']);
        Route::get('/kategori', [ReferensiController::class, 'kategori']);
        Route::post('/kategori', [ReferensiController::class, 'simpanKategori']);
    });
});

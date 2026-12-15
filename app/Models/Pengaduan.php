<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pengaduan extends Model
{
    protected $table = 'pengaduan';
    protected $primaryKey = 'id_pengaduan';
    public $timestamps = false;
    protected $guarded = ['id_pengaduan'];
    protected $casts = ['tanggal_pengajuan' => 'datetime', 'tenggat' => 'date'];

    // Tidak dihitung terlambat jika sudah berakhir atau petugas sudah melapor selesai
    public const TIDAK_DIHITUNG = ['Menunggu Persetujuan', 'Menunggu Konfirmasi', 'Selesai', 'Ditolak', 'Dibatalkan'];

    public function scopeTerlambat($query)
    {
        return $query->whereDate('tenggat', '<', today())->whereNotIn('status', self::TIDAK_DIHITUNG);
    }

    public function terlambat(): bool
    {
        return $this->tenggat && $this->tenggat->lt(today()) && ! in_array($this->status, self::TIDAK_DIHITUNG);
    }

    /** Bentuk satu baris untuk tabel pengaduan. */
    public function ringkas(): array
    {
        return [
            'id' => $this->getKey(),
            'nomor_tiket' => $this->nomor_tiket,
            'judul' => $this->judul,
            'status' => $this->status,
            'terlambat' => $this->terlambat(),
            'tanggal' => $this->tanggal_pengajuan->translatedFormat('d M Y'),
            'instansi' => $this->instansi?->singkatan ?? '-',
            'kategori' => $this->kategori?->nama,
            'alamat' => $this->alamat_lokasi ?: '-',
        ];
    }

    public function kategori()
    {
        return $this->belongsTo(Kategori::class, 'id_kategori', 'id_kategori');
    }

    public function instansi()
    {
        return $this->belongsTo(Instansi::class, 'id_instansi', 'id_instansi');
    }
}

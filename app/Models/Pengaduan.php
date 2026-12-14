<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pengaduan extends Model
{
    protected $table = 'pengaduan';
    protected $primaryKey = 'id_pengaduan';
    public $timestamps = false;
    protected $guarded = ['id_pengaduan'];
    protected $casts = ['tanggal_pengajuan' => 'datetime'];

    /** Bentuk satu baris untuk tabel pengaduan. */
    public function ringkas(): array
    {
        return [
            'id' => $this->getKey(),
            'nomor_tiket' => $this->nomor_tiket,
            'judul' => $this->judul,
            'status' => $this->status,
            'tanggal' => $this->tanggal_pengajuan->translatedFormat('d M Y'),
            'instansi' => $this->instansi?->singkatan ?? '-',
            'kategori' => $this->kategori?->nama,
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

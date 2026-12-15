<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $table = 'pengguna';
    protected $primaryKey = 'id_pengguna';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nama',
        'telepon',
        'nik',
        'email',
        'kata_sandi_hash',
        'peran',
        'id_instansi',
        'status_aktif',
    ];

    protected $hidden = [
        'kata_sandi_hash',
        'remember_token',
    ];

    public function getRememberTokenName(): string
    {
        return '';
    }

    public function getAuthPasswordName(): string
    {
        return 'kata_sandi_hash';
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'kata_sandi_hash' => 'hashed',
            'status_aktif' => 'boolean',
        ];
    }
}

<?php

namespace App\Services;

use App\Models\Pengaduan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PengaduanService
{
    // aksi => [peran, status asal, status tujuan]
    public const AKSI = [
        'distribusi' => ['Admin Provinsi', ['Menunggu Verifikasi'], 'Menunggu Verifikasi'],
        'verifikasi' => ['Admin Instansi', ['Menunggu Verifikasi'], 'Diverifikasi'],
        'tolak' => ['Admin Instansi', ['Menunggu Verifikasi'], 'Ditolak'],
        // juga untuk ganti petugas jika petugas lama berhalangan
        'tugaskan' => ['Admin Instansi', ['Diverifikasi', 'Didistribusikan', 'Diproses'], 'Didistribusikan'],
        'proses' => ['Petugas', ['Didistribusikan'], 'Diproses'],
        'laporkan' => ['Petugas', ['Diproses'], 'Menunggu Konfirmasi'],
        'kembalikan' => ['Masyarakat', ['Menunggu Konfirmasi'], 'Diproses'],
        'konfirmasi' => ['Masyarakat', ['Menunggu Konfirmasi'], 'Selesai'],
    ];

    /** Data pengaduan yang boleh dilihat user. */
    public function untuk(User $user)
    {
        $q = Pengaduan::query();

        return match ($user->peran) {
            'Admin Provinsi', 'Pimpinan' => $q,
            'Admin Instansi' => $q->where('pengaduan.id_instansi', $user->id_instansi),
            'Petugas' => $q->whereIn('id_pengaduan', DB::table('penugasan')
                ->where('id_petugas', $user->getKey())->where('status_aktif', true)->select('id_pengaduan')),
            default => $q->where('id_pelapor', $user->getKey()),
        };
    }

    public function aksiTersedia(User $user, Pengaduan $p): array
    {
        return array_keys(array_filter(self::AKSI, fn ($a, $nama) => $a[0] === $user->peran
            && in_array($p->status, $a[1])
            && ($nama !== 'distribusi' || ! $p->id_instansi), ARRAY_FILTER_USE_BOTH));
    }

    public function buat(User $user, array $data): Pengaduan
    {
        return DB::transaction(function () use ($user, $data) {
            $p = Pengaduan::create($data + [
                'nomor_tiket' => 'SIP-'.date('Y').'-'.Str::upper(Str::random(6)),
                'status' => 'Menunggu Verifikasi',
                'id_pelapor' => $user->getKey(),
                'id_instansi' => DB::table('kategori_instansi')->where('id_kategori', $data['id_kategori'])->value('id_instansi'),
            ]);
            $this->catat($p, $user, null, 'Pengaduan dibuat.');

            return $p;
        });
    }

    public function jalankan(User $user, Pengaduan $p, string $aksi, array $data): void
    {
        DB::transaction(function () use ($user, $p, $aksi, $data) {
            $lama = $p->status;

            if ($aksi === 'distribusi') {
                $p->id_instansi = $data['id_instansi'];
            }
            if ($aksi === 'tugaskan') {
                DB::table('penugasan')->where('id_pengaduan', $p->getKey())->update(['status_aktif' => false]);
                DB::table('penugasan')->insert([
                    'id_pengaduan' => $p->getKey(),
                    'id_petugas' => $data['id_petugas'],
                    'id_penugas' => $user->getKey(),
                ]);
                $p->tenggat = $data['tenggat'];
                $this->beriTahu($data['id_petugas'], $p, "Anda ditugaskan menangani {$p->nomor_tiket}.");
            }

            $p->status = self::AKSI[$aksi][2];
            $p->tanggal_diperbarui = now();
            $p->save();

            $this->catat($p, $user, $lama, $data['catatan'] ?? null);
            $this->beriTahu($p->id_pelapor, $p, "Pengaduan {$p->nomor_tiket}: {$p->status}.");
        });
    }

    private function catat(Pengaduan $p, User $user, ?string $lama, ?string $catatan): void
    {
        DB::table('riwayat_status')->insert([
            'id_pengaduan' => $p->getKey(),
            'status_lama' => $lama,
            'status_baru' => $p->status,
            'id_pelaku' => $user->getKey(),
            'catatan' => $catatan,
        ]);
    }

    private function beriTahu(int $penerima, Pengaduan $p, string $pesan): void
    {
        DB::table('notifikasi')->insert(['id_penerima' => $penerima, 'id_pengaduan' => $p->getKey(), 'pesan' => $pesan]);
    }
}

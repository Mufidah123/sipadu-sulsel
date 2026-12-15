<?php

namespace App\Services;

use App\Models\Pengaduan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PengaduanService
{
    // aksi => [peran, status asal, status tujuan]
    public const AKSI = [
        'distribusi' => ['Admin Provinsi', ['Menunggu Verifikasi'], 'Menunggu Verifikasi'],
        'verifikasi' => ['Admin Instansi', ['Menunggu Verifikasi'], 'Diverifikasi'],
        'tolak' => ['Admin Instansi', ['Menunggu Verifikasi'], 'Ditolak'],

        // Admin Instansi dapat mengganti petugas jika diperlukan.
        'tugaskan' => ['Admin Instansi', ['Diverifikasi', 'Didistribusikan', 'Diproses'], 'Didistribusikan'],

        'proses' => ['Petugas', ['Didistribusikan'], 'Diproses'],
        'laporkan' => ['Petugas', ['Diproses'], 'Menunggu Persetujuan'],

        // Admin Instansi memeriksa hasil pekerjaan petugas.
        'setujui' => ['Admin Instansi', ['Menunggu Persetujuan'], 'Menunggu Konfirmasi'],
        'perbaiki' => ['Admin Instansi', ['Menunggu Persetujuan'], 'Diproses'],

        // Pengaduan salah instansi dikembalikan ke Admin Provinsi.
        'alihkan' => ['Admin Instansi', ['Menunggu Verifikasi'], 'Menunggu Verifikasi'],

        'kembalikan' => ['Masyarakat', ['Menunggu Konfirmasi'], 'Diproses'],
        'batal' => ['Masyarakat', ['Menunggu Verifikasi'], 'Dibatalkan'],
        'kembalikan_tugas' => ['Petugas', ['Didistribusikan'], 'Diverifikasi'],
        'konfirmasi' => ['Masyarakat', ['Menunggu Konfirmasi'], 'Selesai'],
    ];

    /** Data pengaduan yang boleh dilihat user. */
    public function untuk(User $user)
    {
        $q = Pengaduan::query();

        return match ($user->peran) {
            'Admin Provinsi', 'Pimpinan' => $q,

            'Admin Instansi' => $q->where(
                'pengaduan.id_instansi',
                $user->id_instansi
            ),

            'Petugas' => $q->whereIn(
                'id_pengaduan',
                DB::table('penugasan')
                    ->where('id_petugas', $user->getKey())
                    ->where('status_aktif', true)
                    ->select('id_pengaduan')
            ),

            default => $q->where('id_pelapor', $user->getKey()),
        };
    }

    public function aksiTersedia(User $user, Pengaduan $p): array
    {
        return array_keys(array_filter(
            self::AKSI,
            fn ($a, $nama) =>
                $a[0] === $user->peran
                && in_array($p->status, $a[1], true)
                && ($nama !== 'distribusi' || ! $p->id_instansi),
            ARRAY_FILTER_USE_BOTH
        ));
    }

    public function buat(User $user, array $data): Pengaduan
    {
        return DB::transaction(function () use ($user, $data) {
            DB::statement('SELECT pg_advisory_xact_lock(1001)');

            $awal = 'PGD-' . date('Ymd') . '-';

            $urut = (int) substr(
                (string) Pengaduan::where('nomor_tiket', 'like', $awal . '%')
                    ->max('nomor_tiket'),
                -4
            ) + 1;

            $p = Pengaduan::create($data + [
                'nomor_tiket' => $awal . sprintf('%04d', $urut),
                'status' => 'Menunggu Verifikasi',
                'id_pelapor' => $user->getKey(),

                // OPD nonaktif tidak menerima laporan.
                // Pengaduan tanpa OPD ditangani Admin Provinsi.
                'id_instansi' => DB::table('kategori_instansi')
                    ->join(
                        'instansi',
                        'instansi.id_instansi',
                        '=',
                        'kategori_instansi.id_instansi'
                    )
                    ->where('id_kategori', $data['id_kategori'])
                    ->where('instansi.status_aktif', true)
                    ->value('instansi.id_instansi'),
            ]);

            $this->catat($p, $user, null, 'Pengaduan dibuat.');

            if ($p->id_instansi) {
                $this->beriTahuPeran(
                    'Admin Instansi',
                    $p,
                    $p->id_instansi
                );
            } else {
                $this->beriTahuPeran('Admin Provinsi', $p);
            }

            return $p;
        });
    }

    public function jalankan(
        User $user,
        Pengaduan $p,
        string $aksi,
        array $data
    ): void {
        // Petugas wajib memiliki tanggapan publik sejak penanganan terakhir.
        if ($aksi === 'laporkan') {
            $mulai = DB::table('riwayat_status')
                ->where('id_pengaduan', $p->getKey())
                ->where('status_baru', 'Diproses')
                ->max('waktu');

            $ada = DB::table('tanggapan')
                ->where('id_pengaduan', $p->getKey())
                ->where('id_penulis', $user->getKey())
                ->where('jenis', 'Publik')
                ->when(
                    $mulai,
                    fn ($q) => $q->where('waktu', '>=', $mulai)
                )
                ->exists();

            if (! $ada) {
                throw ValidationException::withMessages([
                    'catatan' => 'Tulis catatan penanganan (jenis Publik) terlebih dahulu sebelum mengajukan penyelesaian.',
                ]);
            }
        }

        DB::transaction(function () use ($user, $p, $aksi, $data) {
            $lama = $p->status;

            if ($aksi === 'distribusi') {
                $p->id_instansi = $data['id_instansi'];
            }

            if ($aksi === 'tugaskan') {
                DB::table('penugasan')
                    ->where('id_pengaduan', $p->getKey())
                    ->update(['status_aktif' => false]);

                DB::table('penugasan')->insert([
                    'id_pengaduan' => $p->getKey(),
                    'id_petugas' => $data['id_petugas'],
                    'id_penugas' => $user->getKey(),
                ]);

                $p->tenggat = $data['tenggat'];

                $this->beriTahu(
                    $data['id_petugas'],
                    $p,
                    "Anda ditugaskan menangani {$p->nomor_tiket}."
                );
            }

            // Menonaktifkan penugasan lama.
            if ($aksi === 'kembalikan_tugas') {
                DB::table('penugasan')
                    ->where('id_pengaduan', $p->getKey())
                    ->update(['status_aktif' => false]);
            }

            // Catatan tambahan dari aksi laporkan.
            if ($aksi === 'laporkan' && ! empty($data['catatan'])) {
                DB::table('tanggapan')->insert([
                    'id_pengaduan' => $p->getKey(),
                    'id_penulis' => $user->getKey(),
                    'isi' => $data['catatan'],
                    'jenis' => 'Publik',
                ]);
            }

            // Mengosongkan instansi agar dapat didistribusikan ulang.
            if ($aksi === 'alihkan') {
                $p->id_instansi = null;
            }

            $p->status = self::AKSI[$aksi][2];

            // progres pekerjaan mengikuti tahap penanganan
            $p->progres = match ($aksi) {
                'proses' => max($p->progres, 10),
                'laporkan', 'setujui' => 100,
                'perbaiki', 'kembalikan' => 80,
                default => $p->progres,
            };
            $p->tanggal_diperbarui = now();
            $p->save();

            $this->catat(
                $p,
                $user,
                $lama,
                $data['catatan'] ?? null
            );

            $this->beriTahu(
                $p->id_pelapor,
                $p,
                "Pengaduan {$p->nomor_tiket}: {$p->status}."
            );

            // Notifikasi kepada pihak yang harus bertindak berikutnya.
            match ($aksi) {
                'distribusi', 'laporkan' => $this->beriTahuPeran(
                    'Admin Instansi',
                    $p,
                    $p->id_instansi
                ),

                'alihkan' => $this->beriTahuPeran(
                    'Admin Provinsi',
                    $p
                ),

                'perbaiki', 'kembalikan' => DB::table('penugasan')
                    ->where('id_pengaduan', $p->getKey())
                    ->where('status_aktif', true)
                    ->pluck('id_petugas')
                    ->each(fn ($id) => $this->beriTahu(
                        $id,
                        $p,
                        "Pengaduan {$p->nomor_tiket} perlu diperbaiki."
                    )),

                default => null,
            };
        });
    }

    /** Memberi tahu pelapor ketika ada tanggapan baru. */
    public function beriTahuPelapor(Pengaduan $p): void
    {
        $this->beriTahu(
            $p->id_pelapor,
            $p,
            "Ada tanggapan baru pada {$p->nomor_tiket}."
        );
    }

    /** Keberatan diterima: pengaduan dibuka kembali. */
    public function bukaKembali(User $user, Pengaduan $p): void
    {
        DB::transaction(function () use ($user, $p) {
            $lama = $p->status;

            $p->status = $lama === 'Ditolak'
                ? 'Menunggu Verifikasi'
                : 'Diproses';
            $p->progres = $p->status === 'Diproses' ? 80 : 0;

            $p->tanggal_diperbarui = now();
            $p->save();

            $this->catat(
                $p,
                $user,
                $lama,
                'Keberatan diterima.'
            );

            $this->beriTahu(
                $p->id_pelapor,
                $p,
                "Keberatan {$p->nomor_tiket} diterima, pengaduan dibuka kembali."
            );

            $this->beriTahuPeran(
                'Admin Instansi',
                $p,
                $p->id_instansi
            );
        });
    }

    /** Mengirim notifikasi kepada pengguna berdasarkan peran dan instansi. */
    private function beriTahuPeran(
        string $peran,
        Pengaduan $p,
        ?int $instansi = null
    ): void {
        // Tanpa OPD, pengaduan ditangani Admin Provinsi.
        if ($peran === 'Admin Instansi' && ! $instansi) {
            $peran = 'Admin Provinsi';
        }

        User::where('peran', $peran)
            ->where('status_aktif', true)
            ->when(
                $instansi,
                fn ($q) => $q->where('id_instansi', $instansi)
            )
            ->get()
            ->each(fn ($u) => $this->beriTahu(
                $u->getKey(),
                $p,
                "Pengaduan {$p->nomor_tiket} menunggu tindakan Anda."
            ));
    }

    private function catat(
        Pengaduan $p,
        User $user,
        ?string $lama,
        ?string $catatan
    ): void {
        \App\Support\Log::catat(
            $user->getKey(),
            'Status ' . $p->status,
            $p->nomor_tiket
        );

        DB::table('riwayat_status')->insert([
            'id_pengaduan' => $p->getKey(),
            'status_lama' => $lama,
            'status_baru' => $p->status,
            'id_pelaku' => $user->getKey(),
            'catatan' => $catatan,
        ]);
    }

    private function beriTahu(
        int $penerima,
        Pengaduan $p,
        string $pesan
    ): void {
        DB::table('notifikasi')->insert([
            'id_penerima' => $penerima,
            'id_pengaduan' => $p->getKey(),
            'pesan' => $pesan,
        ]);
    }
}

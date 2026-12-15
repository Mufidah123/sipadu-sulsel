<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Menguji alur pengaduan memakai akun contoh dari database_sipadu.sql.
 * Setiap tes dibungkus transaksi sehingga data tidak tersimpan.
 */
class AlurPengaduanTest extends TestCase
{
    use DatabaseTransactions;

    private function akun(string $email): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    private function buat(string $email = 'masyarakat@example.com'): int
    {
        $this->actingAs($this->akun($email))->post('/pengaduan', [
            'judul' => 'Puskesmas kekurangan obat',
            'uraian' => 'Obat sering kosong.',
            'id_kategori' => DB::table('kategori')->where('nama', 'Kesehatan')->value('id_kategori'),
            'id_wilayah' => DB::table('wilayah')->where('nama', 'Kota Makassar')->value('id_wilayah'),
        ])->assertSessionHasNoErrors();

        return (int) DB::table('pengaduan')->max('id_pengaduan');
    }

    private function aksi(string $email, int $id, string $aksi, array $data = [])
    {
        return $this->actingAs($this->akun($email))->post("/pengaduan/$id/aksi", ['aksi' => $aksi] + $data);
    }

    private function statusPengaduan(int $id): string
    {
        return DB::table('pengaduan')->where('id_pengaduan', $id)->value('status');
    }

    public function test_warga_membuat_pengaduan_dan_admin_opd_diberi_tahu(): void
    {
        $id = $this->buat();

        $this->assertSame('Menunggu Verifikasi', $this->statusPengaduan($id));
        $this->assertTrue(DB::table('notifikasi')->where('id_pengaduan', $id)
            ->where('id_penerima', $this->akun('admin.dinkes@example.com')->getKey())->exists());
    }

    public function test_alur_lengkap_sampai_selesai(): void
    {
        $id = $this->buat();
        $admin = 'admin.dinkes@example.com';
        $petugas = 'petugas.dinkes@example.com';

        $this->aksi($admin, $id, 'verifikasi')->assertSessionHasNoErrors();
        $this->aksi($admin, $id, 'tugaskan', [
            'id_petugas' => $this->akun($petugas)->getKey(),
            'tenggat' => now()->addDays(3)->toDateString(),
        ])->assertSessionHasNoErrors();
        $this->assertSame('Didistribusikan', $this->statusPengaduan($id));

        $this->aksi($petugas, $id, 'proses')->assertSessionHasNoErrors();

        // petugas wajib menulis catatan publik sebelum mengajukan penyelesaian
        $this->aksi($petugas, $id, 'laporkan')->assertSessionHasErrors('catatan');

        $this->actingAs($this->akun($petugas))
            ->patch("/pengaduan/$id/progres", ['progres' => 60])->assertSessionHasNoErrors();
        $this->assertSame(60, (int) DB::table('pengaduan')->where('id_pengaduan', $id)->value('progres'));

        $this->actingAs($this->akun($petugas))
            ->post("/pengaduan/$id/tanggapan", ['isi' => 'Obat sudah dikirim.', 'jenis' => 'Publik'])
            ->assertSessionHasNoErrors();
        $this->aksi($petugas, $id, 'laporkan')->assertSessionHasNoErrors();
        $this->assertSame('Menunggu Persetujuan', $this->statusPengaduan($id));

        $this->aksi($admin, $id, 'setujui')->assertSessionHasNoErrors();
        $this->assertSame('Menunggu Konfirmasi', $this->statusPengaduan($id));

        $this->aksi('masyarakat@example.com', $id, 'konfirmasi')->assertSessionHasNoErrors();
        $this->assertSame('Selesai', $this->statusPengaduan($id));
        $this->assertSame(100, (int) DB::table('pengaduan')->where('id_pengaduan', $id)->value('progres'));
    }

    public function test_tolak_wajib_alasan_lalu_keberatan_diterima_membuka_kembali(): void
    {
        $id = $this->buat();

        $this->aksi('admin.dinkes@example.com', $id, 'tolak')->assertSessionHasErrors('catatan');
        $this->aksi('admin.dinkes@example.com', $id, 'tolak', ['catatan' => 'Bukan kewenangan.'])->assertSessionHasNoErrors();
        $this->assertSame('Ditolak', $this->statusPengaduan($id));

        $warga = $this->akun('masyarakat@example.com');
        $this->actingAs($warga)->post('/keberatan', ['id_pengaduan' => $id, 'alasan' => 'Mohon ditinjau.'])->assertSessionHasNoErrors();
        // keberatan hanya satu kali per pengaduan
        $this->actingAs($warga)->post('/keberatan', ['id_pengaduan' => $id, 'alasan' => 'Lagi.'])->assertSessionHasErrors('id_pengaduan');

        $idKeberatan = DB::table('keberatan')->where('id_pengaduan', $id)->value('id_keberatan');
        $provinsi = $this->akun('admin.provinsi@example.com');
        $this->actingAs($provinsi)->patch("/keberatan/$idKeberatan", ['status' => 'Diterima', 'tanggapan' => 'Dibuka lagi.'])->assertSessionHasNoErrors();
        $this->assertSame('Menunggu Verifikasi', $this->statusPengaduan($id));

        // keputusan yang sudah diberikan tidak bisa diubah
        $this->actingAs($provinsi)->patch("/keberatan/$idKeberatan", ['status' => 'Ditolak', 'tanggapan' => 'Ubah.'])->assertForbidden();
    }

    public function test_warga_bisa_membatalkan_hanya_sebelum_diverifikasi(): void
    {
        $id = $this->buat();
        $this->aksi('masyarakat@example.com', $id, 'batal')->assertSessionHasNoErrors();
        $this->assertSame('Dibatalkan', $this->statusPengaduan($id));

        $lain = $this->buat();
        $this->aksi('admin.dinkes@example.com', $lain, 'verifikasi');
        $this->aksi('masyarakat@example.com', $lain, 'batal')->assertForbidden();
    }

    public function test_hak_akses_per_peran(): void
    {
        $id = $this->buat();

        // hanya Admin OPD yang boleh menolak atau memverifikasi
        $this->aksi('petugas.dinkes@example.com', $id, 'tolak', ['catatan' => 'x'])->assertNotFound();
        $this->aksi('masyarakat@example.com', $id, 'verifikasi')->assertForbidden();
        $this->aksi('admin.provinsi@example.com', $id, 'tolak', ['catatan' => 'x'])->assertForbidden();

        // pimpinan hanya memantau
        $this->actingAs($this->akun('pimpinan@example.com'))
            ->post("/pengaduan/$id/tanggapan", ['isi' => 'Halo', 'jenis' => 'Publik'])->assertForbidden();

        // OPD lain dan warga lain tidak bisa membuka detail
        $this->actingAs($this->akun('admin.putr@example.com'))->get("/pengaduan/$id")->assertNotFound();
        $this->actingAs($this->akun('warga2@example.com'))->get("/pengaduan/$id")->assertNotFound();
    }

    public function test_akun_nonaktif_langsung_dikeluarkan(): void
    {
        $warga = $this->akun('masyarakat@example.com');
        $this->actingAs($warga)->get('/dashboard')->assertOk();

        $warga->forceFill(['status_aktif' => false])->save();
        $this->get('/dashboard')->assertRedirect('/login');
        $this->assertGuest();
    }
}

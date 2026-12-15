<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

/** Admin Instansi mengelola petugas di instansinya sendiri. */
class PetugasController extends Controller
{
    public function index(Request $request)
    {
        $this->izin($request);

        return Inertia::render('Petugas', [
            'petugas' => User::where('peran', 'Petugas')->where('id_instansi', $request->user()->id_instansi)->orderBy('nama')->get()
                ->map(fn ($u) => ['id' => $u->getKey(), ...$u->only('nama', 'email', 'status_aktif')]),
        ]);
    }

    public function store(Request $request)
    {
        $this->izin($request);
        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => 'required|lowercase|email|max:100|unique:pengguna,email',
            'password' => ['required', Password::defaults()],
        ]);

        User::forceCreate([
            'nama' => $data['nama'], 'email' => $data['email'], 'peran' => 'Petugas',
            'kata_sandi_hash' => $data['password'], 'id_instansi' => $request->user()->id_instansi,
        ]);

        return back();
    }

    public function update(Request $request, User $user)
    {
        $this->izin($request, $user);
        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => "required|lowercase|email|max:100|unique:pengguna,email,{$user->getKey()},id_pengguna",
            'password' => ['nullable', Password::defaults()],
        ]);

        $user->forceFill([
            'nama' => $data['nama'], 'email' => $data['email'],
            ...(empty($data['password']) ? [] : ['kata_sandi_hash' => $data['password']]),
        ])->save();

        return back();
    }

    public function toggle(Request $request, User $user)
    {
        $this->izin($request, $user);
        $user->forceFill(['status_aktif' => ! $user->status_aktif])->save();

        return back();
    }

    public function destroy(Request $request, User $user)
    {
        $this->izin($request, $user);

        // petugas yang pernah menangani pengaduan tidak dihapus, cukup dinonaktifkan
        if (DB::table('penugasan')->where('id_petugas', $user->getKey())->exists()) {
            return back()->withErrors(['hapus' => 'Petugas ini pernah menerima penugasan, nonaktifkan saja.']);
        }
        return $this->hapus($user);
    }

    private function izin(Request $request, ?User $sasaran = null): void
    {
        $u = $request->user();
        abort_unless($u->peran === 'Admin Instansi', 403);
        abort_if($sasaran && ($sasaran->peran !== 'Petugas' || $sasaran->id_instansi !== $u->id_instansi), 403);
    }
}

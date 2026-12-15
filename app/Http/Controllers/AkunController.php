<?php

namespace App\Http\Controllers;

use App\Models\Instansi;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AkunController extends Controller
{
    private const PERAN = ['Masyarakat', 'Admin Provinsi', 'Admin Instansi', 'Petugas', 'Pimpinan'];

    public function index(Request $request)
    {
        $this->khususAdmin($request);

        return Inertia::render('AdminProvinsi/Akun', [
            'akun' => User::orderBy('nama')->get()
                ->map(fn ($u) => ['id' => $u->getKey(), ...$u->only('nama', 'email', 'peran', 'status_aktif', 'id_instansi')]),
            'peran' => array_map(fn ($p) => [$p, $p], self::PERAN),
            'instansi' => Instansi::where('status_aktif', true)->get()->map(fn ($i) => [$i->getKey(), $i->nama]),
        ]);
    }

    public function store(Request $request)
    {
        $this->khususAdmin($request);

        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => 'required|lowercase|email|max:100|unique:pengguna,email',
            'password' => ['required', Password::defaults()],
            'peran' => ['required', Rule::in(self::PERAN)],
            'id_instansi' => ['nullable', 'required_if:peran,Admin Instansi,Petugas', 'exists:instansi,id_instansi'],
        ]);

        User::forceCreate([
            'nama' => $data['nama'],
            'email' => $data['email'],
            'peran' => $data['peran'],
            'kata_sandi_hash' => $data['password'],
            'id_instansi' => in_array($data['peran'], ['Admin Instansi', 'Petugas']) ? $data['id_instansi'] : null,
        ]);

        return back();
    }

    public function update(Request $request, User $user)
    {
        $this->khususAdmin($request);
        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => "required|lowercase|email|max:100|unique:pengguna,email,{$user->getKey()},id_pengguna",
            'password' => ['nullable', Password::defaults()],
            'peran' => ['required', Rule::in(self::PERAN)],
            'id_instansi' => ['nullable', 'required_if:peran,Admin Instansi,Petugas', 'exists:instansi,id_instansi'],
        ]);
        abort_if($user->is($request->user()) && $data['peran'] !== $user->peran, 403);

        $user->forceFill([
            'nama' => $data['nama'],
            'email' => $data['email'],
            'peran' => $data['peran'],
            'id_instansi' => in_array($data['peran'], ['Admin Instansi', 'Petugas']) ? $data['id_instansi'] : null,
            ...(empty($data['password']) ? [] : ['kata_sandi_hash' => $data['password']]),
        ]);

        // pindah peran atau OPD: tugas lama dilepas agar bisa ditugaskan ulang
        $pindah = $user->isDirty(['peran', 'id_instansi']);
        $user->save();

        if ($pindah) {
            DB::table('penugasan')->where('id_petugas', $user->getKey())->update(['status_aktif' => false]);
        }

        return back();
    }

    public function destroy(Request $request, User $user)
    {
        $this->khususAdmin($request);
        abort_if($user->is($request->user()), 403);

        return $this->hapus($user);
    }

    public function toggle(Request $request, User $user)
    {
        $this->khususAdmin($request);
        abort_if($user->is($request->user()), 403);
        $user->forceFill(['status_aktif' => ! $user->status_aktif])->save();

        return back();
    }

    private function khususAdmin(Request $request): void
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);
    }
}

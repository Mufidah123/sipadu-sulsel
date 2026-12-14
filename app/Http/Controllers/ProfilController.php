<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class ProfilController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Profil', ['profil' => $request->user()->only('nama', 'email', 'telepon', 'peran')]);
    }

    public function update(Request $request)
    {
        $request->user()->update($request->validate([
            'nama' => 'required|string|max:100',
            'telepon' => ['nullable', 'regex:/^\+?[0-9]{8,15}$/'],
        ]));

        return back();
    }

    public function sandi(Request $request)
    {
        $data = $request->validate([
            'sandi_lama' => 'required|current_password',
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);
        $request->user()->update(['kata_sandi_hash' => $data['password']]);

        return back();
    }
}

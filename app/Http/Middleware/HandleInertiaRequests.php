<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => ['user' => $request->user()?->only('nama', 'peran')],
            'status' => fn () => $request->session()->get('status'),
            'belumDibaca' => fn () => $request->user()
                ? DB::table('notifikasi')->where('id_penerima', $request->user()->getKey())->where('sudah_dibaca', false)->count()
                : 0,
        ];
    }
}

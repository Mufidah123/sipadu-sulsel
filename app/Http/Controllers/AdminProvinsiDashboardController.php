<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminProvinsiDashboardController extends Controller
{
    public function __invoke(Request $request, DashboardService $service)
    {
        abort_unless($request->user()->peran === 'Admin Provinsi', 403);

        return Inertia::render('AdminProvinsi/Dashboard', [
            'ringkasan' => $service->ringkasan(),
            'perInstansi' => $service->perInstansi(),
            'terbaru' => $service->terbaru(),
        ]);
    }
}

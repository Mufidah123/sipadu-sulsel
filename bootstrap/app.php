<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\PastikanAkunAktif::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            // Muat halaman biasa memakai tampilan resources/views/errors/*.blade.php.
            // Permintaan dari Inertia (klik tautan atau kirim form) ditangani di sini.
            if (! $request->header('X-Inertia') || ! in_array($status, [403, 404, 419, 500, 503])) {
                return $response;
            }

            // sesi habis: kembali ke halaman sebelumnya dengan token baru dan pesan
            if ($status === 419) {
                return back()->with('status', 'Sesi Anda sudah habis. Silakan ulangi tindakan tadi.');
            }

            // saat APP_DEBUG aktif, error 500 tetap tampil detail untuk perbaikan
            if (in_array($status, [500, 503]) && config('app.debug')) {
                return $response;
            }

            return Inertia::render('Error', ['status' => $status])->toResponse($request)->setStatusCode($status);
        });
    })->create();

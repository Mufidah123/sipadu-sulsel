<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $judul }} - SIPADU Sulsel</title>
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap" rel="stylesheet" />
    @vite('resources/css/app.css')
</head>
<body class="grid min-h-screen place-items-center bg-gradient-to-b from-blue-100 to-canvas p-4 font-sans text-slate-700 antialiased">
    <main class="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-lg">
        <img src="/images/sipadu-sulsel_logo.png" alt="Logo SIPADU" class="mx-auto h-20 w-20 object-contain">
        <p class="mt-4 text-6xl font-bold text-accent">{{ $kode }}</p>
        <h1 class="mt-2 text-2xl font-bold text-primary">{{ $judul }}</h1>
        <p class="mt-2 text-sm text-neutral">{{ $isi }}</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
            @isset($muat)
                <button type="button" onclick="location.reload()" class="btn btn-outline">Muat ulang</button>
            @endisset
            <a href="{{ auth()->check() ? '/dashboard' : '/' }}" class="btn btn-primary">Ke beranda</a>
            @if (! auth()->check())
                <a href="/login" class="btn btn-accent">Masuk</a>
            @endif
        </div>
    </main>
</body>
</html>

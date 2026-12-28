<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>404 | Halaman tidak ditemukan - {{ config('app.name') }}</title>
        @vite('resources/css/app.css')
    </head>
    <body class="min-h-screen bg-brand-50 font-sans text-ink antialiased">
        <main class="mx-auto flex min-h-screen max-w-site items-center justify-center px-6 py-16">
            <section class="w-full max-w-2xl rounded-panel border border-line bg-surface p-8 text-center shadow-card sm:p-12">
                <p class="font-display text-6xl text-brand-700">404</p>
                <h1 class="mt-5 font-display text-3xl text-brand-900 sm:text-4xl">
                    Halaman tidak ditemukan
                </h1>
                <p class="mt-4 text-ink-muted">
                    Maaf, halaman yang kamu cari tidak tersedia atau sudah dipindahkan.
                </p>
                <a
                    href="{{ route('home') }}"
                    class="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-brand-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                >
                    Kembali ke beranda
                </a>
            </section>
        </main>
    </body>
</html>

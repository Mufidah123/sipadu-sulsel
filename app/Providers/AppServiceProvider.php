<?php

namespace App\Providers;

use Carbon\Carbon;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Validation\Rules\Password::defaults(fn () => \Illuminate\Validation\Rules\Password::min(8)->letters()->numbers());

        Vite::prefetch(concurrency: 3);

        // tanggal tampil dalam bahasa Indonesia (Des, Jan, dst.)
        Carbon::setLocale('id');

        // email atur ulang kata sandi berbahasa Indonesia
        ResetPassword::toMailUsing(function ($pengguna, string $token) {
            $tautan = url(route('password.reset', ['token' => $token, 'email' => $pengguna->getEmailForPasswordReset()], false));
            $menit = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

            return (new MailMessage)
                ->subject('Atur Ulang Kata Sandi SIPADU Sulsel')
                ->greeting("Halo, {$pengguna->nama}!")
                ->line('Kami menerima permintaan untuk mengatur ulang kata sandi akun SIPADU Anda.')
                ->action('Atur Ulang Kata Sandi', $tautan)
                ->line("Tautan ini berlaku selama {$menit} menit.")
                ->line('Jika Anda tidak merasa memintanya, abaikan email ini. Kata sandi Anda tidak akan berubah.')
                ->salutation('Salam, Tim SIPADU Sulawesi Selatan');
        });
    }
}

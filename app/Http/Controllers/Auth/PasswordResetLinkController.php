<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Throwable;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Display the password reset link request view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $tautan = null;

        try {
            $status = Password::sendResetLink($request->only('email'), function ($pengguna, $token) use (&$tautan) {
                $tautan = route('password.reset', ['token' => $token, 'email' => $pengguna->getEmailForPasswordReset()]);
                $pengguna->sendPasswordResetNotification($token);
            });
        } catch (Throwable $e) {
            // SMTP belum diatur atau server email tidak bisa dihubungi
            report($e);

            throw ValidationException::withMessages([
                'email' => 'Email belum bisa dikirim karena layanan email belum diatur. Hubungi admin atau coba lagi nanti.',
            ]);
        }

        if ($status == Password::RESET_LINK_SENT) {
            $pesan = __($status);

            // di komputer lokal tanpa SMTP (MAIL_MAILER=log) tautan ditampilkan agar fitur tetap bisa dicoba
            if ($tautan && app()->environment('local') && config('mail.default') === 'log') {
                $pesan .= " [Mode lokal, SMTP belum diatur] Tautan: {$tautan}";
            }

            return back()->with('status', $pesan);
        }

        throw ValidationException::withMessages([
            'email' => [trans($status)],
        ]);
    }
}

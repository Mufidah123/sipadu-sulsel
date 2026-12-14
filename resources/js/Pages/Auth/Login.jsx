import { Lock, UserRound } from 'lucide-react';
import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'email', label: 'Email atau NIK', icon: UserRound, placeholder: 'Masukkan email atau NIK' },
    { name: 'password', label: 'Kata sandi', type: 'password', icon: Lock, placeholder: 'Masukkan kata sandi' },
];

export default function Login() {
    return <AuthForm title="Selamat datang" subtitle="Masuk ke akun Anda untuk melanjutkan." url="/login" submit="Masuk" fields={FIELDS} link={['/forgot-password', 'Lupa kata sandi?']} />;
}

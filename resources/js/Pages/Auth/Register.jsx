import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'nama', label: 'Nama lengkap' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'telepon', label: 'Nomor telepon', type: 'tel' },
    { name: 'password', label: 'Kata sandi', type: 'password' },
    { name: 'password_confirmation', label: 'Ulangi kata sandi', type: 'password' },
];

export default function Register() {
    return <AuthForm title="Daftar akun" url="/register" submit="Daftar" fields={FIELDS} footer={{ href: '/login', label: 'Sudah punya akun? Masuk' }} />;
}

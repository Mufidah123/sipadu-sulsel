import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Kata sandi', type: 'password' },
];

export default function Login() {
    return <AuthForm title="Masuk" url="/login" submit="Masuk" fields={FIELDS} footer={{ href: '/register', label: 'Belum punya akun? Daftar' }} />;
}

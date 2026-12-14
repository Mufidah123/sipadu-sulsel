import { Lock, Mail } from 'lucide-react';
import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'email', label: 'Email', type: 'email', icon: Mail },
    { name: 'password', label: 'Kata sandi baru', type: 'password', icon: Lock },
    { name: 'password_confirmation', label: 'Ulangi kata sandi', type: 'password', icon: Lock },
];

export default function ResetPassword({ token, email }) {
    return <AuthForm title="Atur ulang sandi" url="/reset-password" submit="Simpan kata sandi" fields={FIELDS} initial={{ token, email }} />;
}

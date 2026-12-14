import { Mail } from 'lucide-react';
import AuthForm from '../../Components/AuthForm';

const FIELDS = [{ name: 'email', label: 'Email', type: 'email', icon: Mail }];

export default function ForgotPassword() {
    return <AuthForm title="Lupa kata sandi" subtitle="Kami kirim tautan reset ke email Anda." url="/forgot-password" submit="Kirim tautan" fields={FIELDS} />;
}

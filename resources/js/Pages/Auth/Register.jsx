import { IdCard, Lock, Mail, Phone, UserRound } from 'lucide-react';
import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'nama', label: 'Nama lengkap', icon: UserRound },
    { name: 'nik', label: 'NIK (16 digit)', icon: IdCard, angka: 16 },
    { name: 'email', label: 'Email', type: 'email', icon: Mail },
    { name: 'telepon', label: 'Nomor telepon', type: 'tel', icon: Phone, angka: 15, opsional: true },
    { name: 'password', label: 'Kata sandi', type: 'password', icon: Lock },
    { name: 'password_confirmation', label: 'Ulangi kata sandi', type: 'password', icon: Lock },
];

export default function Register() {
    return <AuthForm title="Buat akun" subtitle="Daftar untuk mengirim pengaduan." url="/register" submit="Daftar" fields={FIELDS} langkahPertama={4} />;
}

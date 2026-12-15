import { IdCard, Lock, Mail, Phone, UserRound } from 'lucide-react';
import AuthForm from '../../Components/AuthForm';

const FIELDS = [
    { name: 'nama', label: 'Nama lengkap', icon: UserRound, placeholder: 'Masukkan nama lengkap sesuai KTP' },
    { name: 'nik', label: 'NIK (16 digit)', icon: IdCard, angka: 16, placeholder: 'Masukkan 16 digit NIK' },
    { name: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'contoh@email.com' },
    { name: 'telepon', label: 'Nomor telepon', type: 'tel', icon: Phone, angka: 15, opsional: true, placeholder: '08xxxxxxxxxx (opsional)' },
    { name: 'password', label: 'Kata sandi', type: 'password', icon: Lock, placeholder: 'Buat kata sandi' },
    { name: 'password_confirmation', label: 'Ulangi kata sandi', type: 'password', icon: Lock, placeholder: 'Ketik ulang kata sandi' },
];

export default function Register() {
    return <AuthForm title="Buat akun" subtitle="Daftar untuk mengirim pengaduan." url="/register" submit="Daftar" fields={FIELDS} langkahPertama={4} />;
}

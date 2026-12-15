import { router } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import useKonfirmasi from './Konfirmasi';

export default function LogoutButton({ className, size = 16, ...props }) {
    const [tanya, modal] = useKonfirmasi();
    const keluar = () => tanya({ judul: 'Keluar akun?', pesan: 'Anda harus masuk lagi untuk melanjutkan.', tombol: 'Keluar', bahaya: true, aksi: () => router.post('/logout') });

    return (
        <>
            <button type="button" className={className} onClick={keluar} {...props}>
                <LogOut size={size} /> Keluar
            </button>
            {modal}
        </>
    );
}

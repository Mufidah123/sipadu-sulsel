import { Link } from '@inertiajs/react';

const VARIAN = {
    primary: 'btn-primary',
    accent: 'btn-accent',
    danger: 'btn-danger',
    outline: 'btn-outline',
    soft: 'btn-soft',
};

/**
 * Satu-satunya tombol aplikasi. Bila diberi `href` tampil sebagai tautan
 * Inertia dengan gaya yang sama, jadi tombol dan tautan berbentuk tombol identik.
 */
export default function Button({ variant = 'primary', small = false, href, native = false, type = 'submit', className = '', ...props }) {
    const kelas = `btn ${VARIAN[variant]} ${small ? 'btn-sm' : ''} ${className}`;

    // `native`: tautan biasa tanpa Inertia, untuk unduhan berkas
    if (href && native) return <a href={href} className={kelas} {...props} />;

    return href ? <Link href={href} className={kelas} {...props} /> : <button type={type} className={kelas} {...props} />;
}

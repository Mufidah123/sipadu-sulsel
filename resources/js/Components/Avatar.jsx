const UKURAN = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-20 w-20 text-2xl' };

export default function Avatar({ nama = '', src, size = 'md' }) {
    const inisial = nama.split(' ').filter(Boolean).slice(0, 2).map((k) => k[0]).join('').toUpperCase();
    const dasar = `${UKURAN[size]} shrink-0 rounded-full`;

    return src ? (
        <img src={src} alt={nama} className={`${dasar} object-cover`} />
    ) : (
        <span aria-hidden="true" className={`${dasar} grid place-items-center bg-teal-600 font-semibold text-white`}>
            {inisial}
        </span>
    );
}

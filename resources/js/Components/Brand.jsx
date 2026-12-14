export default function Brand() {
    return (
        <div className="flex items-center gap-3">
            <span className="grid h-16 p-1 bg-white rounded-full w-14 shrink-0 place-items-center">
                <img src="/images/sipadu-sulsel_logo.png" alt="Logo SIPADU" className="object-contain w-full h-full" />
            </span>
            <span>
                <span className="block text-lg font-bold leading-tight">SIPADU</span>
                <span className="block text-xs opacity-70">Sistem Pengaduan Masyarakat <br />Provinsi Sulawesi Selatan</span>
            </span>
        </div>
    );
}

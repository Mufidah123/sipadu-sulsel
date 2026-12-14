const R = 60;
const KELILING = 2 * Math.PI * R;

/** Cincin persentase, dipakai di panel kinerja. */
export default function ProgressRing({ persen }) {
    return (
        <div className="relative mx-auto h-36 w-36">
            <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90" role="img" aria-label={`${persen} persen`}>
                <circle cx="75" cy="75" r={R} fill="none" stroke="#e2e8f0" strokeWidth="10" />
                <circle
                    cx="75" cy="75" r={R} fill="none" stroke="#159A91" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(persen / 100) * KELILING} ${KELILING}`}
                    className="transition-all duration-700"
                />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-2xl font-bold text-primary">{persen.toLocaleString('id-ID', { minimumFractionDigits: 1 })}%</span>
        </div>
    );
}

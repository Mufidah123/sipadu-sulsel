import { UserRound } from 'lucide-react';

const UKURAN = { md: ['h-10 w-10', 22], lg: ['h-20 w-20', 44] };

export default function Avatar({ size = 'md' }) {
    const [kotak, ikon] = UKURAN[size];

    return (
        <span aria-hidden="true" className={`${kotak} grid shrink-0 place-items-center rounded-full bg-secondary text-white`}>
            <UserRound size={ikon} />
        </span>
    );
}

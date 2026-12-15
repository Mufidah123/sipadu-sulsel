import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Kotak dialog untuk form. Ditutup dengan tombol Batal, ×, atau Esc. */
export default function Modal({ judul, tutup, children }) {
    const dialog = useRef(null);

    useEffect(() => dialog.current.showModal(), []);

    return createPortal(
        <dialog
            ref={dialog}
            onCancel={(e) => { e.preventDefault(); tutup(); }}
            className="m-auto max-h-[90vh] w-[min(92vw,32rem)] overflow-y-auto rounded-2xl p-6 shadow-2xl backdrop:bg-black/50"
        >
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-primary">{judul}</h2>
                <button type="button" onClick={tutup} aria-label="Tutup" className="px-2 text-2xl text-neutral">×</button>
            </div>
            {children}
        </dialog>,
        document.body,
    );
}

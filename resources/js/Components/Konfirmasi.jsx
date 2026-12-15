import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button';

function Modal({ judul, pesan, tombol = 'Ya, lanjutkan', bahaya, aksi, tutup }) {
    const dialog = useRef(null);

    // <dialog> bawaan: fokus terkunci di dalam modal dan bisa ditutup dengan Esc
    useEffect(() => dialog.current.showModal(), []);

    // dipasang di body agar tidak ikut tersembunyi bersama dropdown atau sidebar
    return createPortal(
        <dialog ref={dialog} onClose={tutup} className="m-auto w-[min(90vw,24rem)] rounded-2xl p-6 text-left shadow-2xl backdrop:bg-black/50">
            <h2 className="text-lg font-bold text-primary">{judul}</h2>
            <p className="mt-2 text-sm font-normal text-neutral">{pesan}</p>
            <div className="mt-6 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={tutup}>Batal</Button>
                <Button type="button" variant={bahaya ? 'danger' : 'primary'} onClick={() => { tutup(); aksi(); }}>{tombol}</Button>
            </div>
        </dialog>,
        document.body,
    );
}

/** const [tanya, modal] = useKonfirmasi(); lalu tanya({ judul, pesan, aksi }) dan render {modal}. */
export default function useKonfirmasi() {
    const [isi, setIsi] = useState(null);

    return [setIsi, isi && <Modal {...isi} tutup={() => setIsi(null)} />];
}

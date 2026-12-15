import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function Peta({ titik = [], onPilih }) {
    const el = useRef(null);
    const peta = useRef(null);
    const lapis = useRef(null);
    useEffect(() => {
        peta.current = L.map(el.current).setView([-4.3, 119.9], 7);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(peta.current);
        lapis.current = L.layerGroup().addTo(peta.current);
        if (onPilih) peta.current.on('click', (e) => onPilih(e.latlng.lat.toFixed(7), e.latlng.lng.toFixed(7)));
        return () => peta.current.remove();
    }, []);
    useEffect(() => {
        lapis.current.clearLayers();
        titik.forEach((t) => {
            const m = L.circleMarker([t.lintang, t.bujur], { radius: 8 }).addTo(lapis.current);
            if (t.id) {
                const a = document.createElement('a');
                a.href = `/pengaduan/${t.id}`;
                a.textContent = `${t.nomor_tiket} · ${t.judul} (${t.status})`;
                m.bindPopup(a);
            }
        });
        // satu titik (detail pengaduan atau pilihan pengguna): arahkan peta ke sana
        if (titik.length === 1) peta.current.setView([titik[0].lintang, titik[0].bujur], Math.max(peta.current.getZoom(), 14));
    }, [JSON.stringify(titik)]);
    return <div ref={el} className="relative z-0 h-80 w-full rounded-lg" />;
}

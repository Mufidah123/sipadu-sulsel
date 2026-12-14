export default function Berkas({ items }) {
    return items.map((l) => (
        <a key={l.id_lampiran} href={`/lampiran/${l.id_lampiran}`} className="mr-3 mt-1 inline-block text-xs text-accent underline">{l.nama_berkas}</a>
    ));
}

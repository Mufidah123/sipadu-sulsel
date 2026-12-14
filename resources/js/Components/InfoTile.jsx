export default function InfoTile({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-100 text-secondary"><Icon size={18} /></span>
            <span className="text-sm">
                <span className="block text-xs text-neutral">{label}</span>
                <span className="font-semibold text-primary">{value}</span>
            </span>
        </div>
    );
}

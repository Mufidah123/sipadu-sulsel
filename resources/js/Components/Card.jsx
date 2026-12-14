export default function Card({ title, action, className = '', children }) {
    return (
        <section className={`min-w-0 rounded-2xl bg-white p-5 shadow-sm ${className}`}>
            {title && (
                <header className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="font-semibold text-slate-800">{title}</h2>
                    {action}
                </header>
            )}
            {children}
        </section>
    );
}

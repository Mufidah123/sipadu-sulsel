export default function Card({ title, action, className = '', children }) {
    return (
        <section className={`min-w-0 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/70 ${className}`}>
            {title && (
                <header className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-primary">{title}</h2>
                    {action}
                </header>
            )}
            {children}
        </section>
    );
}

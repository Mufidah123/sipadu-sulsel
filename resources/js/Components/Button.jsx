export default function Button({ className = '', ...props }) {
    return (
        <button
            {...props}
            className={`rounded-lg bg-[#183a63] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 ${className}`}
        />
    );
}

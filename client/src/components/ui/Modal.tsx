import { ReactNode, useEffect } from 'react';

export default function Modal({
    open, onClose, children,
}: { open: boolean; onClose: () => void; children: ReactNode }) {
    useEffect(() => {
        function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
        if (open) window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={onClose} />
            <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-4 shadow-xl">
                {children}
            </div>
        </div>
    );
}

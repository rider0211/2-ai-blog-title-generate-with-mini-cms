import { useState, useEffect } from 'react';
import Modal from './Modal';

export default function TagModal({
    open, onClose, onSubmit, title, initialTag = '',
}: {
    open: boolean; onClose: () => void; onSubmit: (tag: string) => void;
    title: string; initialTag?: string;
}) {
    const [tag, setTag] = useState(initialTag);
    useEffect(() => { setTag(initialTag); }, [initialTag, open]);

    return (
        <Modal open={open} onClose={onClose}>
            <h3 className="text-lg font-semibold mb-2">Save “{title}”</h3>
            <label className="block text-sm mb-1">Tag (optional)</label>
            <input
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2"
                value={tag}
                onChange={e => setTag(e.target.value)}
                placeholder="e.g., SEO, Marketing"
            />
            <div className="flex justify-end gap-2 mt-3">
                <button onClick={onClose} className="px-3 py-1 rounded-lg bg-slate-600">Cancel</button>
                <button onClick={() => onSubmit(tag.trim())} className="px-3 py-1 rounded-lg bg-emerald-600">Save</button>
            </div>
        </Modal>
    );
}

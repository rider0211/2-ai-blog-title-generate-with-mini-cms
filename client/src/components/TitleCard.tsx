import { useState } from 'react';
import type { TitleItem } from '../lib/types';
import { toast } from 'react-toastify';
import TagModal from './ui/TagModal';
import ConfirmModal from './ui/ConfirmModal';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function TitleCard({ item, onChange }: { item: TitleItem, onChange: () => void }) {
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(item.title);
    const [tag, setTag] = useState(item.tag || '');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [tagOpen, setTagOpen] = useState(false);

    async function save() {
        const res = await fetch(`${API}/titles/${item.id}`, {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, tag })
        });
        if (res.ok) { setEditing(false); onChange(); toast.success('Updated'); }
        else { const d = await res.json(); toast.error(d.error || 'Update failed'); }
    }

    async function remove() {
        const res = await fetch(`${API}/titles/${item.id}`, { method: 'DELETE' });
        if (res.ok) { onChange(); toast.success('Deleted'); }
        else { toast.error('Delete failed'); }
    }

    return (
        <div className="bg-slate-800 rounded-xl p-3 border border-slate-700">
            {editing ? (
                <div className="space-y-2">
                    <input className="w-full rounded-lg bg-slate-900 px-3 py-2" value={title} onChange={e => setTitle(e.target.value)} />
                    <div className="flex gap-2">
                        <button onClick={() => setTagOpen(true)} className="px-3 py-1 rounded-lg bg-emerald-700/60">Set Tag…</button>
                        <button onClick={save} className="px-3 py-1 rounded-lg bg-indigo-600">Save</button>
                        <button onClick={() => { setEditing(false); setTitle(item.title); setTag(item.tag || ''); }} className="px-3 py-1 rounded-lg bg-slate-600">Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="font-medium">{item.title}</div>
                        <div className="text-xs text-slate-400">Topic: {item.topic}</div>
                        {item.tag && <span className="inline-block mt-1 text-xs bg-emerald-700/40 border border-emerald-600 px-2 py-0.5 rounded-full">{item.tag}</span>}
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setEditing(true)} className="px-2 py-1 rounded-lg bg-slate-700 text-sm">Edit</button>
                        <button onClick={() => setConfirmOpen(true)} className="px-2 py-1 rounded-lg bg-rose-600 text-sm">Delete</button>
                    </div>
                </div>
            )}

            <TagModal
                open={tagOpen}
                title={title}
                initialTag={tag}
                onClose={() => setTagOpen(false)}
                onSubmit={(t) => { setTag(t); setTagOpen(false); }}
            />
            <ConfirmModal
                open={confirmOpen}
                title="Delete this title?"
                description="This action cannot be undone."
                confirmText="Delete"
                onCancel={() => setConfirmOpen(false)}
                onConfirm={() => { setConfirmOpen(false); remove(); }}
            />
        </div>
    );
}

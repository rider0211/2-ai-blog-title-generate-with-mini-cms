import { useState } from 'react';
import { toast } from 'react-toastify';
import TagModal from './ui/TagModal';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

type Idea = string;
type Mode = 'gen' | 'regen' | null;

function Spinner() {
    return (
        <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
            <path d="M22 12a10 10 0 0 1-10 10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
    );
}

export default function Generator({ onSaved }: { onSaved: () => void }) {
    const [topic, setTopic] = useState('');
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState<Mode>(null);
    const [error, setError] = useState<string | null>(null);
    const [tagModal, setTagModal] = useState<{ open: boolean, title: string | null }>({ open: false, title: null });

    async function generate(more = false) {
        try {
            setLoading(true); setError(null); setMode(more ? 'regen' : 'gen');
            const exclude = more ? ideas : [];
            const res = await fetch(`${API}/generate`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, exclude })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            setIdeas(data.ideas);
        } catch (e: any) {
            setError(e.message);
            toast.error(e.message || 'Failed to generate');
        } finally { setLoading(false); setMode(null); }
    }

    async function save(title: string, tag?: string) {
        const res = await fetch(`${API}/titles`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic, title, tag })
        });
        if (res.ok) { toast.success('Saved'); onSaved(); }
        else { const d = await res.json(); toast.error(d.error || 'Failed to save'); }
    }

    const disabled = !topic || loading;

    return (
        <div className="bg-slate-900/60 backdrop-blur rounded-2xl p-4 shadow border border-slate-800">
            <label className="block text-sm mb-2">Topic</label>
            <input
                className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., online poker strategies"
                value={topic}
                onChange={e => setTopic(e.target.value)}
            />
            <div className="flex gap-2 mt-3">
                <button
                    onClick={() => generate(false)}
                    disabled={disabled}
                    aria-busy={loading && mode === 'gen'}
                    className="inline-flex items-center px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading && mode === 'gen' ? (<><Spinner /> Generating…</>) : 'Generate 5'}
                </button>
                <button
                    onClick={() => generate(true)}
                    disabled={!ideas.length || loading}
                    aria-busy={loading && mode === 'regen'}
                    className="inline-flex items-center px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading && mode === 'regen' ? (<><Spinner /> Regenerating…</>) : 'Regenerate (no dups)'}
                </button>
            </div>
            {error && <p className="text-rose-400 mt-3 text-sm">{error}</p>}
            <ul className="mt-4 space-y-2">
                {ideas.map((t, i) => (
                    <li key={i} className="flex items-center justify-between bg-slate-800/80 rounded-xl p-3 border border-slate-700">
                        <span className="pr-3">{t}</span>
                        <button onClick={() => setTagModal({ open: true, title: t })} className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm">Save</button>
                    </li>
                ))}
            </ul>

            <TagModal
                open={tagModal.open}
                title={tagModal.title || ''}
                onClose={() => setTagModal({ open: false, title: null })}
                onSubmit={(tag) => { if (tagModal.title) save(tagModal.title, tag); setTagModal({ open: false, title: null }); }}
            />
        </div>
    );
}

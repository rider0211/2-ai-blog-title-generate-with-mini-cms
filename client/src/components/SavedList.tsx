import { useEffect, useState } from 'react';
import TitleCard from './TitleCard';
import type { TitleItem } from '../lib/types';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function SavedList() {
    const [items, setItems] = useState<TitleItem[]>([]);
    const [search, setSearch] = useState('');
    const [tag, setTag] = useState('');
    const [tags, setTags] = useState<{ tag: string, count: number }[]>([]);

    async function load() {
        const q = new URLSearchParams({ ...(search ? { search } : {}), ...(tag ? { tag } : {}) });
        const res = await fetch(`${API}/titles?${q.toString()}`);
        setItems(await res.json());
    }

    async function loadTags() {
        const res = await fetch(`${API}/tags`);
        setTags(await res.json());
    }

    useEffect(() => { load(); }, [search, tag]);
    useEffect(() => { loadTags(); }, []);

    return (
        <div className="bg-slate-900/40 rounded-2xl p-4 shadow">
            <div className="flex gap-2 mb-3">
                <input className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-3 py-2" placeholder="Search titles or topics" value={search} onChange={e => setSearch(e.target.value)} />
                <select className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2" value={tag} onChange={e => setTag(e.target.value)}>
                    <option value="">All tags</option>
                    {tags.map(t => <option key={t.tag} value={t.tag}>{t.tag} ({t.count})</option>)}
                </select>
            </div>
            <div className="space-y-2">
                {items.map(item => <TitleCard key={item.id} item={item} onChange={load} />)}
                {!items.length && <p className="text-sm text-slate-400">No saved titles yet.</p>}
            </div>
        </div>
    );
}
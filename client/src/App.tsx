import { useState } from 'react';
import Generator from './components/Generator';
import SavedList from './components/SavedList';

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <div className="relative min-h-screen text-slate-100 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800">
      {/* soft radial highlight */}
      <div className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_50%_at_50%_20%,_black,transparent)] bg-gradient-to-b from-indigo-500/20 via-purple-500/10 to-transparent" />
      <div className="relative max-w-5xl mx-auto p-6">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">AI Blog Title Generator</h1>
          <p className="text-slate-300">Generate, save, tag, search, and manage catchy blog titles.</p>
        </header>
        <div className="grid md:grid-cols-2 gap-6">
          <Generator onSaved={() => setRefreshKey(k => k + 1)} />
          <SavedList key={refreshKey} />
        </div>
      </div>
    </div>
  );
}
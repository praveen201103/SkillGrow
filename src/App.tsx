import { useEffect, useState } from 'react';
import './index.css';
import type { AuthResponse, DashboardPayload } from '../shared/types.ts';

export default function App() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error(`API health check failed (${response.status})`);
        return response.json();
      })
      .then(() => setError(null))
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to reach the API');
      });
  }, []);

  return (
    <main className="min-h-screen bg-stone-100 text-slate-900 flex items-center justify-center p-6">
      <section className="max-w-lg rounded-2xl bg-white border border-stone-200 p-8 shadow-sm">
        <h1 className="text-2xl font-bold">SkillGrow</h1>
        <p className="mt-2 text-sm text-slate-600">
          The application shell is loaded and ready.
        </p>
        {error && <p className="mt-4 text-sm text-rose-700">{error}</p>}
      </section>
    </main>
  );
}

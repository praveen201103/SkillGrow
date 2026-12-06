import { useEffect, useState } from 'react';
import './index.css';

export default function App() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });

        const contentType = response.headers.get('content-type') || '';
        if (!response.ok) {
          throw new Error(`API health check failed (${response.status})`);
        }
        if (!contentType.includes('application/json')) {
          throw new Error('API returned HTML instead of JSON');
        }

        await response.json();
        if (!cancelled) setError(null);
      } catch (reason) {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Unable to reach the API');
        }
      }
    }

    void checkHealth();
    return () => {
      cancelled = true;
    };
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

import { useEffect, useState } from 'react';
import { Activity, Globe2, Monitor, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';

export default function SessionsPage() {
  const { request } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadSessions() {
    setLoading(true); setError('');
    try {
      const data = await request('/api/v1/profile/sessions');
      setSessions(Array.isArray(data) ? data : data.sessions || []);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadSessions(); }, []);

  async function revoke(sessionId) {
    try { await request(`/api/v1/profile/sessions/${sessionId}`, { method: 'DELETE' }); await loadSessions(); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div className="rise-in"><SectionHeading eyebrow="Account security" title="Sessions" description="Review the devices signed in to your account and revoke sessions you no longer recognize." />
    {error && <p role="alert" className="mb-4 rounded-md bg-coral/10 px-4 py-3 text-sm text-[#8d422f]">{error}</p>}
    <div className="overflow-hidden rounded-lg border border-ink/10 bg-white">
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4"><div className="flex items-center gap-2 text-sm font-semibold"><Activity size={17} className="text-blue" />Sign-in history</div><span className="font-mono text-[10px] text-ink/45">{sessions.filter((session) => session.isActive).length} ACTIVE</span></div>
      {loading ? <p className="px-5 py-12 text-center text-sm text-ink/45">Loading sessions…</p> : sessions.length ? <div className="divide-y divide-ink/5">{sessions.map((session) => <div key={session.id || session._id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-md bg-paper">{/Android|iPhone|Mobile/i.test(session.userAgent || '') ? <Smartphone size={18} /> : <Monitor size={18} />}</div><div><p className="text-sm font-semibold">{session.userAgent || 'Signed-in device'}</p><p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/45"><span className="inline-flex items-center gap-1"><Globe2 size={12} />{session.ipAddress || 'IP unavailable'}</span><span>{session.createdAt ? new Date(session.createdAt).toLocaleString() : 'Date unavailable'}</span></p></div></div><div className="flex items-center gap-3">{session.isCurrent && <StatusBadge><ShieldCheck size={12} />Current</StatusBadge>}{!session.isCurrent && session.isActive && <Button variant="quiet" className="min-h-8 px-2 text-xs" onClick={() => revoke(session.id || session._id)}>Revoke</Button>}{!session.isActive && <StatusBadge tone="neutral">Revoked</StatusBadge>}</div></div>)}</div> : <div className="px-5 py-12 text-center"><p className="text-sm font-semibold">No sign-in history found</p><p className="mt-1 text-xs text-ink/45">Sessions will appear here after you sign in.</p></div>}
    </div>
  </div>;
}
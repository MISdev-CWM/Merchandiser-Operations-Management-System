import { useEffect, useState } from 'react';
import { KeyRound, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { roleLabel } from '../../lib/roles.js';

export default function ProfilePage() {
  const { request, user, role } = useAuth();
  const [profile, setProfile] = useState(user || {});
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    request('/api/v1/profile').then((data) => setProfile(data.user || data)).catch((requestError) => setError(requestError.message));
  }, []);

  async function saveProfile(event) {
    event.preventDefault(); setNotice(''); setError('');
    try {
      const data = await request('/api/v1/profile', { method: 'PATCH', body: { fullName: profile.fullName, mobileNumber: profile.mobileNumber || '' } });
      setProfile(data); setNotice('Profile saved.');
    } catch (requestError) { setError(requestError.message); }
  }

  async function updatePassword(event) {
    event.preventDefault(); setNotice(''); setError('');
    try {
      await request('/api/v1/profile/password', { method: 'POST', body: password });
      setPassword({ currentPassword: '', newPassword: '' });
      setNotice('Password changed. Your other sessions have been signed out.');
    } catch (requestError) { setError(requestError.message); }
  }

  return <div className="rise-in"><SectionHeading eyebrow="Account settings" title="My profile" description="Manage your personal details and sign-in security." />
    {(notice || error) && <p role={error ? 'alert' : 'status'} className={`mb-5 rounded-md px-4 py-3 text-sm ${error ? 'bg-coral/10 text-[#a73535]' : 'bg-sky text-navy'}`}>{error || notice}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid content-start gap-5">
        <section className="rounded-lg border border-ink/10 bg-white p-5 sm:p-7"><div className="mb-5"><h2 className="font-semibold">Personal details</h2><p className="mt-1 text-xs text-ink/50">Update the details associated with your account.</p></div><form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2"><Field label="Full name" value={profile.fullName || ''} onChange={(event) => setProfile({ ...profile, fullName: event.target.value })} required /><Field label="Mobile number" value={profile.mobileNumber || ''} onChange={(event) => setProfile({ ...profile, mobileNumber: event.target.value })} /><Field label="Email" value={profile.email || ''} disabled /><Field label="Username" value={profile.username || ''} disabled /><div className="sm:col-span-2"><Button type="submit"><Save size={15} />Save changes</Button></div></form></section>
        <section className="rounded-lg border border-ink/10 bg-white p-5 sm:p-7"><div className="mb-5 flex items-center gap-3"><div className="grid size-9 place-items-center rounded-md bg-sky"><KeyRound size={17} className="text-blue" /></div><div><h2 className="font-semibold">Change password</h2><p className="mt-1 text-xs text-ink/50">Changing your password signs out your other active sessions.</p></div></div><form onSubmit={updatePassword} className="grid gap-4 sm:grid-cols-2"><Field label="Current password" type="password" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} required /><Field label="New password" type="password" autoComplete="new-password" minLength="12" hint="At least 12 characters." value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} required /><div className="sm:col-span-2"><Button type="submit">Update password</Button></div></form></section>
      </div>
      <aside className="h-fit rounded-lg bg-[#eaf1f8] p-5"><div className="flex items-center gap-2"><ShieldCheck size={18} className="text-blue" /><h2 className="text-sm font-semibold">Access assignment</h2></div><dl className="mt-5 grid gap-4 text-sm"><div><dt className="text-xs text-ink/45">Role</dt><dd className="mt-1 font-semibold">{roleLabel(role)}</dd></div><div><dt className="text-xs text-ink/45">Divisions</dt><dd className="mt-1 font-semibold">{profile.assignedDivisions?.length ? profile.assignedDivisions.join(', ') : 'All divisions'}</dd></div><div><dt className="text-xs text-ink/45">Account status</dt><dd className="mt-1 font-semibold">{profile.isActive === false ? 'Inactive' : 'Active'}</dd></div></dl></aside>
    </div>
  </div>;
}
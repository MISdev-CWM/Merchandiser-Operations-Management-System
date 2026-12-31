import { useEffect, useState } from 'react';
import { Plus, Search, UsersRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Field, SelectField } from '../../components/ui/Field.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { roleLabel } from '../../lib/roles.js';

const roles = ['admin', 'brand_manager', 'report_viewer', 'merchandiser'];
const divisions = ['GT', 'MT', 'PHC'];
const initialForm = { fullName: '', username: '', email: '', mobileNumber: '', password: '', role: 'merchandiser', assignedDivisions: ['GT'], assignedBrandIds: '', assignedRoute: '' };

export default function UserManagementPage() {
  const { request } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  async function loadUsers() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: '25' });
      if (roleFilter) params.set('role', roleFilter);
      const result = await request(`/api/v1/provisioning/users?${params}`);
      setUsers(result.data || []);
      setPagination(result.pagination || { page: 1, pages: 1, total: (result.data || []).length });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUsers(); }, [page, roleFilter]);

  const visibleUsers = users.filter((user) => `${user.fullName} ${user.username} ${user.email}`.toLowerCase().includes(query.toLowerCase()));

  async function createUser(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        assignedDivisions: form.assignedDivisions,
        assignedBrandIds: form.role === 'brand_manager' ? form.assignedBrandIds.split(',').map((id) => id.trim()).filter(Boolean) : [],
        assignedRoute: form.role === 'merchandiser' && form.assignedRoute.trim() ? form.assignedRoute.trim() : null,
      };
      await request('/api/v1/provisioning/users', { method: 'POST', body: payload });
      setModalOpen(false);
      setForm(initialForm);
      setPage(1);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function updateForm(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function toggleDivision(division) {
    setForm((current) => ({ ...current, assignedDivisions: current.assignedDivisions.includes(division) ? current.assignedDivisions.filter((item) => item !== division) : [...current.assignedDivisions, division] }));
  }

  return (
    <div className="rise-in">
      <SectionHeading eyebrow="System administration" title="User accounts" description="Create and review accounts. Role and division scope are enforced by the service." action={<Button onClick={() => { setError(''); setModalOpen(true); }}><Plus size={16} />Add user</Button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input aria-label="Search users" placeholder="Search name, username, email" value={query} onChange={(event) => setQuery(event.target.value)} className="h-10 w-full rounded-md border border-ink/10 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue" /></label>
        <select aria-label="Filter by role" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }} className="h-10 min-w-44 rounded-md border border-ink/10 bg-white px-3 text-sm outline-none focus:border-blue"><option value="">All roles</option>{roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}</select>
      </div>
      <div className="overflow-hidden rounded-lg border border-ink/10 bg-white">
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3 sm:px-5"><div className="flex items-center gap-2 text-sm font-semibold"><UsersRound size={17} className="text-blue" />Accounts</div><span className="font-mono text-[10px] text-ink/45">{pagination.total} TOTAL</span></div>
        {error && <p role="alert" className="m-4 rounded-md bg-coral/10 px-3 py-2 text-sm text-[#a73535]">{error}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-paper/70 text-[10px] uppercase text-ink/45"><tr><th className="px-5 py-3 font-semibold">Name</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Divisions</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Email</th></tr></thead>
            <tbody className="divide-y divide-ink/5">
              {loading ? <tr><td colSpan="5" className="px-5 py-12 text-center text-sm text-ink/45">Loading accounts…</td></tr> : visibleUsers.length ? visibleUsers.map((user) => <tr key={user.id} className="hover:bg-paper/45"><td className="px-5 py-3.5"><p className="font-semibold">{user.fullName}</p><p className="mt-0.5 text-xs text-ink/45">@{user.username}</p></td><td className="px-4 py-3.5">{roleLabel(user.role)}</td><td className="px-4 py-3.5 text-xs text-ink/60">{user.assignedDivisions?.length ? user.assignedDivisions.join(', ') : 'All divisions'}</td><td className="px-4 py-3.5"><StatusBadge tone={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Active' : 'Inactive'}</StatusBadge></td><td className="px-5 py-3.5 text-xs text-ink/55">{user.email}</td></tr>) : <tr><td colSpan="5" className="px-5 py-12 text-center text-sm text-ink/45">No accounts match this view.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-ink/10 px-4 py-3 sm:px-5"><p className="text-xs text-ink/50">Page {pagination.page || page} of {Math.max(pagination.pages || 1, 1)}</p><div className="flex gap-2"><Button variant="secondary" className="min-h-8 px-3 text-xs" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Previous</Button><Button variant="secondary" className="min-h-8 px-3 text-xs" disabled={page >= (pagination.pages || 1) || loading} onClick={() => setPage((current) => current + 1)}>Next</Button></div></div>
      </div>

      {modalOpen && <Modal title="Create user account" onClose={() => setModalOpen(false)} wide><form onSubmit={createUser} className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" value={form.fullName} onChange={(event) => updateForm('fullName', event.target.value)} required minLength="1" maxLength="120" />
        <Field label="Username" value={form.username} onChange={(event) => updateForm('username', event.target.value)} required minLength="3" maxLength="60" pattern="[A-Za-z0-9._-]+" />
        <Field label="Email" type="email" value={form.email} onChange={(event) => updateForm('email', event.target.value)} required />
        <Field label="Mobile number" value={form.mobileNumber} onChange={(event) => updateForm('mobileNumber', event.target.value)} />
        <SelectField label="Role" value={form.role} onChange={(event) => { updateForm('role', event.target.value); if (event.target.value === 'admin') updateForm('assignedDivisions', ['GT']); }}><option value="">Choose a role</option>{roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}</SelectField>
        <Field label="Temporary password" type="password" value={form.password} onChange={(event) => updateForm('password', event.target.value)} required minLength="12" autoComplete="new-password" hint="At least 12 characters. Share securely with the account holder." />
        {form.role === 'brand_manager' && <Field className="sm:col-span-2" label="Assigned brand IDs" value={form.assignedBrandIds} onChange={(event) => updateForm('assignedBrandIds', event.target.value)} required placeholder="24-character IDs, comma separated" hint="Enter at least one valid MongoDB brand ID." />}
        {form.role === 'merchandiser' && <Field className="sm:col-span-2" label="Assigned route ID" value={form.assignedRoute} onChange={(event) => updateForm('assignedRoute', event.target.value)} placeholder="Optional MongoDB route ID" />}
        <fieldset className="sm:col-span-2"><legend className="mb-2 text-sm font-semibold">Assigned divisions</legend><div className="flex flex-wrap gap-2">{divisions.map((division) => <label key={division} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${form.assignedDivisions.includes(division) ? 'border-blue bg-blue/5' : 'border-ink/10 bg-white'}`}><input type="checkbox" checked={form.assignedDivisions.includes(division)} onChange={() => toggleDivision(division)} className="accent-blue" />{division}</label>)}</div><p className="mt-1.5 text-xs text-ink/45">Merchandisers need exactly one division; Admins need at least one.</p></fieldset>
        {error && <p role="alert" className="sm:col-span-2 rounded-md bg-coral/10 px-3 py-2 text-sm text-[#a73535]">{error}</p>}
        <div className="mt-2 flex justify-end gap-2 sm:col-span-2"><Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create account'}</Button></div>
      </form></Modal>}
    </div>
  );
}
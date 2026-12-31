import { useEffect, useMemo, useState } from 'react';
import { KeyRound, LockKeyhole, Plus, Save, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyRoleForm = { slug: '', name: '', description: '' };
const emptyPermissionForm = { slug: '', description: '' };

function displaySlug(slug = '') {
  return slug.replaceAll(':', ' / ').replaceAll('_', ' ');
}

export default function AccessManagementPage() {
  const { request } = useAuth();
  const [view, setView] = useState('roles');
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleSlug, setSelectedRoleSlug] = useState('');
  const [draftPermissionIds, setDraftPermissionIds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [roleForm, setRoleForm] = useState(emptyRoleForm);
  const [permissionForm, setPermissionForm] = useState(emptyPermissionForm);
  const [formError, setFormError] = useState('');

  async function loadDefinitions() {
    setLoading(true);
    setPageError('');
    try {
      const [roleData, permissionData] = await Promise.all([
        request('/api/v1/provisioning/roles'),
        request('/api/v1/provisioning/permissions'),
      ]);
      setRoles(Array.isArray(roleData) ? roleData : []);
      setPermissions(Array.isArray(permissionData) ? permissionData : []);
      setSelectedRoleSlug((current) => current || roleData?.[0]?.slug || '');
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDefinitions(); }, []);

  const selectedRole = roles.find((role) => role.slug === selectedRoleSlug);
  const protectedRole = selectedRole?.isSystem || selectedRole?.slug === 'super_admin';
  const currentPermissionIds = (selectedRole?.permissions || []).map((permission) => permission.id || permission._id).filter(Boolean);
  const isDirty = currentPermissionIds.length !== draftPermissionIds.length
    || currentPermissionIds.some((id) => !draftPermissionIds.includes(String(id)));

  useEffect(() => {
    setDraftPermissionIds(currentPermissionIds.map(String));
  }, [selectedRoleSlug, roles]);

  const visiblePermissions = useMemo(() => permissions.filter((permission) => (
    `${permission.slug} ${permission.description}`.toLowerCase().includes(search.toLowerCase())
  )), [permissions, search]);

  const permissionGroups = useMemo(() => visiblePermissions.reduce((groups, permission) => {
    const category = permission.slug.split(':')[0];
    groups[category] ||= [];
    groups[category].push(permission);
    return groups;
  }, {}), [visiblePermissions]);

  function togglePermission(permissionId) {
    setDraftPermissionIds((current) => current.includes(permissionId)
      ? current.filter((id) => id !== permissionId)
      : [...current, permissionId]);
  }

  async function saveAssignments() {
    if (!selectedRole || protectedRole) return;
    setSaving(true);
    setPageError('');
    setNotice('');
    try {
      await request(`/api/v1/provisioning/roles/${encodeURIComponent(selectedRole.slug)}/permissions`, {
        method: 'PUT',
        body: { permissionIds: draftPermissionIds },
      });
      await loadDefinitions();
      setNotice(`Permissions updated for ${selectedRole.name}.`);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function createRole(event) {
    event.preventDefault();
    setFormError('');
    try {
      const created = await request('/api/v1/provisioning/roles', {
        method: 'POST',
        body: { ...roleForm, slug: roleForm.slug.trim().toLowerCase() },
      });
      setRoleModalOpen(false);
      setRoleForm(emptyRoleForm);
      setSelectedRoleSlug(created.slug);
      await loadDefinitions();
      setNotice(`Role created: ${created.name}. Assign its permissions here.`);
    } catch (error) {
      setFormError(error.message);
    }
  }

  async function createPermission(event) {
    event.preventDefault();
    setFormError('');
    try {
      await request('/api/v1/provisioning/permissions', {
        method: 'POST',
        body: { ...permissionForm, slug: permissionForm.slug.trim().toLowerCase() },
      });
      setPermissionModalOpen(false);
      setPermissionForm(emptyPermissionForm);
      await loadDefinitions();
      setNotice('Permission added to the catalog. Assign it to roles from Role access.');
    } catch (error) {
      setFormError(error.message);
    }
  }

  return (
    <div className="rise-in">
      <SectionHeading
        eyebrow="System administration"
        title="Access control"
        description="Manage permission definitions and assign them to roles. Super Admin system access is protected."
        action={view === 'roles'
          ? <Button onClick={() => { setFormError(''); setRoleModalOpen(true); }}><Plus size={16} />Create role</Button>
          : <Button onClick={() => { setFormError(''); setPermissionModalOpen(true); }}><Plus size={16} />Add permission</Button>}
      />

      <div className="mb-5 flex gap-1 border-b border-ink/10">
        <button onClick={() => { setView('roles'); setNotice(''); }} className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold ${view === 'roles' ? 'border-blue text-navy' : 'border-transparent text-ink/50 hover:text-ink'}`}><SlidersHorizontal size={16} />Role access</button>
        <button onClick={() => { setView('permissions'); setNotice(''); }} className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold ${view === 'permissions' ? 'border-blue text-navy' : 'border-transparent text-ink/50 hover:text-ink'}`}><KeyRound size={16} />Permission catalog <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px]">{permissions.length}</span></button>
      </div>

      {pageError && <p role="alert" className="mb-4 rounded-md bg-coral/10 px-4 py-3 text-sm text-[#a73535]">{pageError}</p>}
      {notice && <p role="status" className="mb-4 rounded-md bg-sky px-4 py-3 text-sm text-navy">{notice}</p>}

      {view === 'roles' ? (
        <div className="grid items-start gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
          <section className="overflow-hidden rounded-lg border border-ink/10 bg-white">
            <div className="border-b border-ink/10 px-4 py-3"><h2 className="text-sm font-semibold">Roles</h2><p className="mt-1 text-xs text-ink/50">Choose a role to review its grants.</p></div>
            {loading ? <p className="px-4 py-8 text-center text-xs text-ink/45">Loading roles…</p> : roles.length ? <div className="grid gap-1 p-2">{roles.map((role) => <button key={role.slug} onClick={() => { setSelectedRoleSlug(role.slug); setNotice(''); }} className={`flex min-h-[68px] items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition ${selectedRoleSlug === role.slug ? 'bg-blue/10 text-navy' : 'hover:bg-paper'}`}><span className="min-w-0"><span className="block truncate text-sm font-semibold">{role.name}</span><span className="mt-0.5 block truncate font-mono text-[10px] text-ink/45">{role.slug}</span></span><span className="shrink-0 rounded bg-paper px-2 py-1 font-mono text-[10px] text-ink/55">{role.permissions?.length || 0}</span></button>)}</div> : <p className="px-4 py-8 text-center text-xs text-ink/45">No roles were returned.</p>}
          </section>

          <section className="overflow-hidden rounded-lg border border-ink/10 bg-white">
            {selectedRole ? <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-6">
                <div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{selectedRole.name}</h2>{protectedRole && <StatusBadge tone="neutral"><LockKeyhole size={12} />System locked</StatusBadge>}</div><p className="mt-1 text-xs text-ink/50">{selectedRole.description || selectedRole.slug}</p></div>
                <div className="text-right"><p className="font-mono text-lg font-bold text-navy">{protectedRole ? currentPermissionIds.length : draftPermissionIds.length}</p><p className="text-[10px] uppercase text-ink/45">of {permissions.length} grants</p></div>
              </div>
              {protectedRole && <div className="flex items-start gap-2 border-b border-ink/10 bg-paper/70 px-5 py-3 text-xs leading-5 text-ink/55 sm:px-6"><LockKeyhole size={14} className="mt-0.5 shrink-0 text-ink/45" />System role permissions are read-only through this API. Create a separate role to customize access.</div>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3 sm:px-6">
                <label className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input aria-label="Search permissions" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter by permission or description" className="h-9 w-full rounded-md border border-ink/10 bg-paper/60 pl-9 pr-3 text-xs outline-none focus:border-blue" /></label>
                <p className="text-xs text-ink/45">{visiblePermissions.length} permissions</p>
              </div>
              <div className="max-h-[560px] overflow-y-auto p-4 sm:p-5">
                {Object.keys(permissionGroups).length ? <div className="grid gap-5 md:grid-cols-2">{Object.entries(permissionGroups).map(([category, items]) => <fieldset key={category} className="min-w-0"><legend className="mb-2 font-mono text-[10px] uppercase text-blue">{category} <span className="text-ink/35">({items.length})</span></legend><div className="grid gap-1">{items.map((permission) => {
                  const permissionId = String(permission.id);
                  const checked = draftPermissionIds.includes(permissionId);
                  return <label key={permission.id} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition ${checked ? 'border-blue/25 bg-blue/5' : 'border-transparent hover:bg-paper'} ${protectedRole ? 'cursor-not-allowed opacity-75' : ''}`}><input type="checkbox" checked={checked} disabled={protectedRole} onChange={() => togglePermission(permissionId)} className="mt-0.5 size-4 accent-blue" /><span className="min-w-0"><span className="block break-all font-mono text-xs font-bold text-ink">{permission.slug}</span><span className="mt-1 block text-xs leading-5 text-ink/55">{permission.description}</span></span></label>;
                })}</div></fieldset>)}</div> : <p className="py-10 text-center text-sm text-ink/45">No permissions match this filter.</p>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-paper/40 px-5 py-3 sm:px-6"><p className="text-xs text-ink/45">Changes affect every account assigned to this role.</p><Button onClick={saveAssignments} disabled={protectedRole || !isDirty || saving}>{saving ? 'Saving…' : <><Save size={15} />Save assignments</>}</Button></div>
            </> : <div className="px-6 py-16 text-center"><ShieldCheck size={24} className="mx-auto text-blue" /><p className="mt-3 text-sm font-semibold">Select a role</p><p className="mt-1 text-xs text-ink/45">Role permission assignments will appear here.</p></div>}
          </section>
        </div>
      ) : (
        <section className="overflow-hidden rounded-lg border border-ink/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4"><div><h2 className="text-sm font-semibold">Permission definitions</h2><p className="mt-1 text-xs text-ink/50">Available grants that can be assigned to roles.</p></div><label className="relative min-w-[220px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input aria-label="Search permission catalog" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search catalog" className="h-9 w-full rounded-md border border-ink/10 bg-paper/60 pl-9 pr-3 text-xs outline-none focus:border-blue" /></label></div>
          {loading ? <p className="px-5 py-12 text-center text-sm text-ink/45">Loading permissions…</p> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-paper/70 text-[10px] uppercase text-ink/45"><tr><th className="px-5 py-3 font-semibold">Permission</th><th className="px-4 py-3 font-semibold">Description</th><th className="px-5 py-3 font-semibold">Source</th></tr></thead><tbody className="divide-y divide-ink/5">{visiblePermissions.length ? visiblePermissions.map((permission) => <tr key={permission.id} className="hover:bg-paper/45"><td className="px-5 py-3.5"><span className="font-mono text-xs font-bold">{permission.slug}</span></td><td className="px-4 py-3.5 text-xs text-ink/60">{permission.description}</td><td className="px-5 py-3.5"><StatusBadge tone={permission.isSystem ? 'neutral' : 'green'}>{permission.isSystem ? 'System' : 'Custom'}</StatusBadge></td></tr>) : <tr><td colSpan="3" className="px-5 py-12 text-center text-sm text-ink/45">No permissions match this search.</td></tr>}</tbody></table></div>}
          <div className="border-t border-ink/10 px-5 py-3 text-xs text-ink/45">New permission definitions are not automatically granted to any role.</div>
        </section>
      )}

      {roleModalOpen && <Modal title="Create role" onClose={() => setRoleModalOpen(false)}><form onSubmit={createRole} className="grid gap-4"><Field label="Role name" value={roleForm.name} onChange={(event) => setRoleForm({ ...roleForm, name: event.target.value })} required minLength="2" maxLength="100" placeholder="e.g. Regional Coordinator" /><Field label="Role slug" value={roleForm.slug} onChange={(event) => setRoleForm({ ...roleForm, slug: event.target.value })} required pattern="[a-zA-Z][a-zA-Z0-9_-]{1,59}" maxLength="60" hint="Lowercase letters, numbers, underscores, and hyphens." placeholder="regional_coordinator" /><label className="grid gap-1.5 text-sm font-semibold"><span>Description</span><textarea value={roleForm.description} onChange={(event) => setRoleForm({ ...roleForm, description: event.target.value })} maxLength="240" rows="3" className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 font-normal outline-none focus:border-blue focus:ring-2 focus:ring-blue/15" /></label>{formError && <p role="alert" className="rounded-md bg-coral/10 px-3 py-2 text-sm text-[#a73535]">{formError}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setRoleModalOpen(false)}>Cancel</Button><Button type="submit"><Plus size={15} />Create role</Button></div></form></Modal>}
      {permissionModalOpen && <Modal title="Add permission" onClose={() => setPermissionModalOpen(false)}><form onSubmit={createPermission} className="grid gap-4"><Field label="Permission slug" value={permissionForm.slug} onChange={(event) => setPermissionForm({ ...permissionForm, slug: event.target.value })} required pattern="[a-zA-Z][a-zA-Z0-9:_-]{1,99}" maxLength="100" hint="Use resource:action, such as inventory:read." placeholder="inventory:read" /><label className="grid gap-1.5 text-sm font-semibold"><span>Description</span><textarea value={permissionForm.description} onChange={(event) => setPermissionForm({ ...permissionForm, description: event.target.value })} required minLength="1" maxLength="240" rows="3" className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 font-normal outline-none focus:border-blue focus:ring-2 focus:ring-blue/15" placeholder="Read inventory records." /></label>{formError && <p role="alert" className="rounded-md bg-coral/10 px-3 py-2 text-sm text-[#a73535]">{formError}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setPermissionModalOpen(false)}>Cancel</Button><Button type="submit"><Plus size={15} />Add permission</Button></div></form></Modal>}
    </div>
  );
}
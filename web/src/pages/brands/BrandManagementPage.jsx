import { useEffect, useState } from 'react';
import { Building2, Pencil, Plus, Search } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyForm = { name: '', code: '', description: '' };

export default function BrandManagementPage() {
  const { request } = useAuth();
  const [brands, setBrands] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function loadBrands() {
    setLoading(true);
    setError('');
    try {
      const data = await request('/api/v1/provisioning/brands');
      setBrands(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBrands(); }, []);

  function openCreate() {
    setError('');
    setNotice('');
    setEditingBrand(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(brand) {
    setError('');
    setNotice('');
    setEditingBrand(brand);
    setForm({ name: brand.name, code: brand.code, description: brand.description || '' });
    setModalOpen(true);
  }

  async function saveBrand(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const path = editingBrand
        ? `/api/v1/provisioning/brands/${editingBrand.id}`
        : '/api/v1/provisioning/brands';
      await request(path, {
        method: editingBrand ? 'PATCH' : 'POST',
        body: { ...form, code: form.code.trim().toUpperCase() },
      });
      setModalOpen(false);
      await loadBrands();
      setNotice(editingBrand ? 'Brand details updated.' : 'Brand added to the catalog.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(brand) {
    setError('');
    setNotice('');
    try {
      await request(`/api/v1/provisioning/brands/${brand.id}`, {
        method: 'PATCH',
        body: { isActive: !brand.isActive },
      });
      await loadBrands();
      setNotice(`${brand.name} is now ${brand.isActive ? 'inactive' : 'active'}.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const visibleBrands = brands.filter((brand) => (
    `${brand.name} ${brand.code} ${brand.description}`.toLowerCase().includes(query.toLowerCase())
  ));

  return (
    <div className="rise-in">
      <SectionHeading
        eyebrow="System administration"
        title="Brand management"
        description="Maintain the brand catalog and control which brands are active for the organization."
        action={<Button onClick={openCreate}><Plus size={16} />Add brand</Button>}
      />
      {error && <p role="alert" className="mb-4 rounded-md bg-coral/10 px-4 py-3 text-sm text-[#a73535]">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-md bg-sky px-4 py-3 text-sm text-navy">{notice}</p>}
      <section className="overflow-hidden rounded-lg border border-ink/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-sm font-semibold"><Building2 size={17} className="text-blue" />Brand catalog <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink/50">{brands.length}</span></div>
          <label className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input aria-label="Search brands" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, code, description" className="h-9 w-full rounded-md border border-ink/10 bg-paper/60 pl-9 pr-3 text-xs outline-none focus:border-blue" /></label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-paper/70 text-[10px] uppercase text-ink/45"><tr><th className="px-5 py-3 font-semibold">Brand</th><th className="px-4 py-3 font-semibold">Code</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Actions</th></tr></thead>
            <tbody className="divide-y divide-ink/5">
              {loading ? <tr><td colSpan="4" className="px-5 py-12 text-center text-sm text-ink/45">Loading brands…</td></tr> : visibleBrands.length ? visibleBrands.map((brand) => (
                <tr key={brand.id} className="hover:bg-paper/45">
                  <td className="px-5 py-3.5"><p className="font-semibold">{brand.name}</p>{brand.description && <p className="mt-0.5 text-xs text-ink/45">{brand.description}</p>}</td>
                  <td className="px-4 py-3.5"><span className="font-mono text-xs font-bold">{brand.code}</span></td>
                  <td className="px-4 py-3.5"><StatusBadge tone={brand.isActive ? 'green' : 'red'}>{brand.isActive ? 'Active' : 'Inactive'}</StatusBadge></td>
                  <td className="px-5 py-3.5"><div className="flex justify-end gap-2"><Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => openEdit(brand)}><Pencil size={14} />Edit</Button><Button variant="quiet" className="min-h-8 px-3 text-xs" onClick={() => toggleActive(brand)}>{brand.isActive ? 'Deactivate' : 'Activate'}</Button></div></td>
                </tr>
              )) : <tr><td colSpan="4" className="px-5 py-12 text-center text-sm text-ink/45">{brands.length ? 'No brands match this search.' : 'No brands have been added yet.'}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && <Modal title={editingBrand ? 'Edit brand' : 'Add brand'} onClose={() => setModalOpen(false)}><form onSubmit={saveBrand} className="grid gap-4">
        <Field label="Brand name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength="2" maxLength="120" placeholder="Northstar Foods" />
        <Field label="Brand code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} required minLength="2" maxLength="40" pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,39}" hint="Letters, numbers, underscores, and hyphens." placeholder="NORTHSTAR" />
        <label className="grid gap-1.5 text-sm font-semibold"><span>Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength="240" rows="3" className="w-full rounded-md border border-ink/15 bg-white px-3 py-2 font-normal outline-none focus:border-blue focus:ring-2 focus:ring-blue/15" /></label>
        {error && <p role="alert" className="rounded-md bg-coral/10 px-3 py-2 text-sm text-[#a73535]">{error}</p>}
        <div className="mt-2 flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : editingBrand ? 'Save changes' : 'Add brand'}</Button></div>
      </form></Modal>}
    </div>
  );
}
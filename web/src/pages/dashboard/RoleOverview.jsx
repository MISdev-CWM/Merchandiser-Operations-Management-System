import { ArrowUpRight, Check, CircleHelp, KeyRound, MapPinned, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { displayName, roleLabel } from '../../lib/roles.js';

const permissionGroups = [
  { prefix: 'attendance:', title: 'Attendance' },
  { prefix: 'merchandising:', title: 'Merchandising' },
  { prefix: 'visits:', title: 'Visits' },
  { prefix: 'reports:', title: 'Reports' },
  { prefix: 'brands:', title: 'Brands' },
];

export default function RoleOverview({ heading, description }) {
  const { user, role, permissions } = useAuth();
  const allowedGroups = permissionGroups.filter((group) => permissions.some((permission) => permission.startsWith(group.prefix)));
  const divisions = user?.assignedDivisions || [];

  return (
    <div className="rise-in">
      <SectionHeading eyebrow="Your workspace" title={heading} description={description} />
      <section className="relative overflow-hidden rounded-lg bg-navy p-6 text-white sm:p-8">
        <div className="absolute -right-16 -top-28 size-72 rounded-full border border-white/10" />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div><p className="font-mono text-[10px] uppercase text-sky">Signed in as</p><h2 className="mt-2 text-2xl font-semibold">{displayName(user)}</h2><p className="mt-1 text-sm text-white/65">{user?.email}</p></div>
          <StatusBadge>{roleLabel(role)}</StatusBadge>
        </div>
        <div className="relative mt-8 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
          <div><p className="font-mono text-[9px] uppercase text-white/45">Divisions</p><div className="mt-2 flex items-center gap-2"><MapPinned size={15} className="text-sky" /><p className="text-sm font-medium">{divisions.length ? divisions.join(', ') : 'All divisions'}</p></div></div>
          <div><p className="font-mono text-[9px] uppercase text-white/45">Access grants</p><div className="mt-2 flex items-center gap-2"><KeyRound size={15} className="text-sky" /><p className="text-sm font-medium">{permissions.length} permissions</p></div></div>
          <div><p className="font-mono text-[9px] uppercase text-white/45">Account status</p><div className="mt-2 flex items-center gap-2"><ShieldCheck size={15} className="text-sky" /><p className="text-sm font-medium">{user?.isActive === false ? 'Inactive' : 'Active'}</p></div></div>
        </div>
      </section>

      <div className="mt-9 flex items-end justify-between gap-4"><div><p className="font-mono text-[10px] uppercase text-blue">Access at a glance</p><h2 className="mt-1 text-lg font-semibold">Your work areas</h2></div><Link to="/profile" className="inline-flex items-center gap-1 text-xs font-semibold text-blue hover:underline">Account details <ArrowUpRight size={14} /></Link></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {allowedGroups.length ? allowedGroups.map((group) => {
          const grants = permissions.filter((permission) => permission.startsWith(group.prefix));
          return <div key={group.prefix} className="flex min-h-[116px] flex-col justify-between rounded-md border border-ink/10 bg-white p-4"><div className="flex items-center justify-between"><span className="text-sm font-semibold">{group.title}</span><Check size={16} className="text-blue" /></div><p className="text-xs text-ink/50">{grants.map((permission) => permission.split(':')[1]).join(' · ')}</p></div>;
        }) : <div className="rounded-md border border-ink/10 bg-white p-5 text-sm text-ink/55">No operational permissions are assigned to this account.</div>}
        <Link to="/profile" className="group flex min-h-[116px] flex-col justify-between rounded-md border border-ink/10 bg-[#eaf1f8] p-4 transition hover:border-blue/40"><div className="flex items-center justify-between"><span className="text-sm font-semibold">Personal settings</span><UserRound size={17} className="text-blue" /></div><p className="flex items-center gap-1 text-xs text-ink/55 group-hover:text-blue">Profile and security <ArrowUpRight size={13} /></p></Link>
      </div>
      <div className="mt-8 flex items-start gap-3 rounded-md border border-ink/10 bg-white/65 p-4"><CircleHelp size={17} className="mt-0.5 shrink-0 text-blue" /><p className="text-xs leading-5 text-ink/55">Live attendance, visit, and merchandising records will appear here when the corresponding business APIs are connected. This view currently reflects your account and assigned access only.</p></div>
    </div>
  );
}
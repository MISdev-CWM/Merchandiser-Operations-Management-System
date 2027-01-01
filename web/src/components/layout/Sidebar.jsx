import { NavLink } from "react-router-dom";
import {
  Activity,
  BadgeCheck,
  Building2,
  CircleUserRound,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { ROLE_HOME, roleLabel, displayName } from "../../lib/roles.js";

export function Sidebar({ open, onNavigate }) {
  const { role, permissions, user, signOut } = useAuth();
  //   const links = [
  //     { to: ROLE_HOME[role] || '/home', label: 'Overview', icon: LayoutDashboard },
  //     ...(role === 'super_admin' ? [{ to: '/users', label: 'User accounts', icon: UsersRound }] : []),
  //     { to: '/profile', label: 'My profile', icon: CircleUserRound },
  //     ...(permissions.includes('sessions:read') ? [{ to: '/sessions', label: 'Sessions', icon: Activity }] : []),
  //   ];
  const links = [
    {
      to: ROLE_HOME[role] || "/home",
      label: "Overview",
      icon: LayoutDashboard,
    },
    ...(role === "super_admin"
      ? [
          { to: "/users", label: "User accounts", icon: UsersRound },
          { to: "/brands", label: "Brands", icon: Building2 },
          { to: "/access", label: "Access control", icon: ShieldCheck },
        ]
      : []),
    { to: "/profile", label: "My profile", icon: CircleUserRound },
    // ...(permissions.includes("sessions:read")
    //   ? [{ to: "/sessions", label: "Sessions", icon: Activity }]
    //   : []),
  ];
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-ink/35 lg:hidden"
          onClick={onNavigate}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-ink/10 bg-[#eaf1f8] transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[76px] items-center gap-3 border-b border-ink/10 px-6">
          <div className="grid size-9 place-items-center rounded-md bg-blue text-white">
            <BadgeCheck size={19} />
          </div>
          <div>
            <p className="text-sm font-bold">FIELDWORK</p>
            <p className="font-mono text-[9px] uppercase text-ink/45">
              Operations system
            </p>
          </div>
        </div>
        <div className="px-4 pt-7">
          <p className="mb-3 px-3 font-mono text-[9px] uppercase text-ink/40">
            Workspace
          </p>
          <nav className="grid gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${isActive ? "bg-blue text-white" : "text-ink/65 hover:bg-white/70 hover:text-ink"}`
                }
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mx-6 mt-8 border-t border-ink/10 pt-5">
          <p className="mb-3 font-mono text-[9px] uppercase text-ink/40">
            Your access
          </p>
          <div className="rounded-md bg-white/70 p-3">
            <p className="text-xs font-semibold">{roleLabel(role)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(user?.assignedDivisions || []).length ? (
                user.assignedDivisions.map((division) => (
                  <span
                    key={division}
                    className="rounded bg-sky px-2 py-0.5 font-mono text-[10px] text-navy"
                  >
                    {division}
                  </span>
                ))
              ) : (
                <span className="text-xs text-ink/45">All divisions</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-auto border-t border-ink/10 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-blue/15 text-xs font-bold text-navy">
              {displayName(user).slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">
                {displayName(user)}
              </p>
              <p className="truncate text-[11px] text-ink/45">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-ink/60 transition hover:bg-white/70 hover:text-ink"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

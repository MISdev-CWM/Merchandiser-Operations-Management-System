import { useState } from 'react';
import { ArrowRight, BadgeCheck, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Field } from '../../components/ui/Field.jsx';

export default function LoginPage() {
  const { signIn } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(login.trim(), password);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,0.85fr)]">
      <section className="relative hidden overflow-hidden bg-navy px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-36 -top-32 size-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-4 size-[300px] rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3"><div className="grid size-10 place-items-center rounded-md bg-white text-blue"><BadgeCheck size={22} /></div><div><p className="font-bold">FIELDWORK</p><p className="font-mono text-[9px] uppercase text-white/55">Operations system</p></div></div>
        <div className="relative max-w-xl py-16">
          <p className="mb-5 font-mono text-[10px] uppercase text-sky">Merchandising operations</p>
          <h1 className="text-5xl font-semibold leading-[1.08] xl:text-6xl">Good work,<br />well in hand.</h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/70">One clear view of your field team, access, and day-to-day operations.</p>
          <div className="mt-14 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-white/55"><span className="grid size-8 place-items-center rounded-full bg-white/10"><LockKeyhole size={15} /></span>Private workspace · Authorized access only</div>
        </div>
        <p className="relative font-mono text-[10px] uppercase text-white/40">FIELDWORK / 01</p>
      </section>
      <section className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-[400px] rise-in">
          <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="grid size-10 place-items-center rounded-md bg-blue text-white"><BadgeCheck size={21} /></div><div><p className="font-bold">FIELDWORK</p><p className="font-mono text-[9px] uppercase text-ink/45">Operations system</p></div></div>
          <p className="font-mono text-[10px] uppercase text-blue">Welcome back</p>
          <h2 className="mt-2 text-3xl font-semibold">Sign in to your account</h2>
          <p className="mt-2 text-sm text-ink/55">Use your work username or email address.</p>
          <form onSubmit={handleSubmit} className="mt-9 grid gap-5">
            <Field label="Username or email" autoComplete="username" value={login} onChange={(event) => setLogin(event.target.value)} required autoFocus />
            <label className="grid gap-1.5 text-sm font-semibold">
              <span>Password</span>
              <span className="relative">
                <input className="min-h-11 w-full rounded-md border border-ink/15 bg-white px-3 pr-11 font-normal outline-none transition focus:border-blue focus:ring-2 focus:ring-blue/15" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                <button type="button" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/45 hover:text-ink" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
            </label>
            {error && <p role="alert" className="rounded-md border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm text-[#a73535]">{error}</p>}
            <Button type="submit" disabled={busy} className="mt-1 min-h-12 w-full">{busy ? 'Signing in…' : 'Sign in'}{!busy && <ArrowRight size={16} />}</Button>
          </form>
          <p className="mt-7 border-t border-ink/10 pt-5 text-xs leading-5 text-ink/45">Access is managed by your organization. Contact your system administrator if you need an account.</p>
        </div>
      </section>
    </main>
  );
}
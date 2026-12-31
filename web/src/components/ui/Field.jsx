export function Field({ label, hint, className = '', ...props }) {
  return (
    <label className={`grid gap-1.5 text-sm font-semibold text-ink ${className}`}>
      <span>{label}</span>
      <input className="min-h-11 w-full rounded-md border border-ink/15 bg-white px-3 font-normal outline-none transition focus:border-blue focus:ring-2 focus:ring-blue/15" {...props} />
      {hint && <span className="text-xs font-normal text-ink/50">{hint}</span>}
    </label>
  );
}

export function SelectField({ label, children, className = '', ...props }) {
  return (
    <label className={`grid gap-1.5 text-sm font-semibold text-ink ${className}`}>
      <span>{label}</span>
      <select className="min-h-11 w-full rounded-md border border-ink/15 bg-white px-3 font-normal outline-none transition focus:border-blue focus:ring-2 focus:ring-blue/15" {...props}>
        {children}
      </select>
    </label>
  );
}
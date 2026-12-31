export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-navy text-white hover:bg-blue disabled:bg-ink/35',
    secondary: 'border border-ink/15 bg-white text-ink hover:bg-paper disabled:opacity-50',
    quiet: 'text-ink/65 hover:bg-ink/5 hover:text-ink disabled:opacity-50',
    danger: 'bg-[#a74332] text-white hover:bg-[#873626] disabled:opacity-50',
  };
  return (
    <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
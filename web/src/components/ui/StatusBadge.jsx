export function StatusBadge({ children, tone = 'green' }) {
  const tones = {
    green: 'bg-[#e2eee3] text-[#315d4a]',
    amber: 'bg-[#f5edcf] text-[#785c0e]',
    red: 'bg-[#f8e4de] text-[#a74332]',
    neutral: 'bg-ink/5 text-ink/60',
  };
  return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}
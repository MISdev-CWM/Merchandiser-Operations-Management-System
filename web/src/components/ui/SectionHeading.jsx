export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 font-mono text-[10px] uppercase text-blue">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold text-ink">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/60">{description}</p>}
      </div>
      {action}
    </div>
  );
}
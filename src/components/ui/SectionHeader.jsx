export default function SectionHeader({ eyebrow, icon: Icon, title, description, actions, id }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="eyebrow">
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="mt-3 text-3xl font-semibold sm:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

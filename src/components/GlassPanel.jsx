
export default function GlassPanel({
  children,
  className = '',
  title,
  subtitle,
  action,
}) {
  return (
    <section className={`glass-panel ${className}`}>
      {(title || subtitle || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-[11px] text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}

      <div className="p-4">{children}</div>
    </section>
  )
}

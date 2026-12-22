import type { ReactNode } from 'react';

/** Sección de Configuración: en el celular se pliega y muestra un resumen; desde `md` queda abierta. */
export function ConfigSection({
  id,
  icon,
  title,
  summary,
  needsAttention,
  open,
  onToggle,
  action,
  children,
}: {
  id: string;
  icon: string;
  title: string;
  summary: string;
  needsAttention?: boolean;
  open: boolean;
  onToggle: () => void;
  action?: { icon: string; label: string; onClick: () => void };
  children: ReactNode;
}) {
  const contentId = `${id}-contenido`;
  const actionButton = action && (
    <button
      type="button"
      onClick={action.onClick}
      className="flex h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
    >
      <span className="material-symbols-outlined text-lg">{action.icon}</span>
      {action.label}
    </button>
  );

  return (
    <section
      id={id}
      className="scroll-mt-20 rounded-xl border border-black/5 bg-white shadow-sm md:scroll-mt-24"
    >
      <h2 className="md:hidden">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left"
        >
          <span className="material-symbols-outlined text-primary" aria-hidden="true">
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-foreground">{title}</span>
            <span
              className={`block truncate text-sm ${
                needsAttention ? 'font-semibold text-amber-800' : 'text-muted'
              }`}
            >
              {summary}
            </span>
          </span>
          <span className="material-symbols-outlined text-muted" aria-hidden="true">
            {open ? 'expand_less' : 'expand_more'}
          </span>
        </button>
      </h2>

      <div className="mx-6 hidden min-h-16 items-center justify-between border-b border-black/10 md:flex">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <span className="material-symbols-outlined text-primary" aria-hidden="true">
            {icon}
          </span>
          {title}
        </h2>
        {actionButton}
      </div>

      <div
        id={contentId}
        className={`px-4 pb-4 md:block md:px-6 md:pt-5 md:pb-6 ${open ? '' : 'hidden'}`}
      >
        {actionButton && (
          <div className="mb-2 flex justify-end border-t border-black/5 pt-1 md:hidden">
            {actionButton}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

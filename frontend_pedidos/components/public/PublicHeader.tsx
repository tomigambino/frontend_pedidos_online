import type { ReactNode } from 'react';

/** Barra superior de las páginas del cliente: volver, nombre del local y una acción opcional. */
export function PublicHeader({
  title,
  backHref,
  backLabel,
  action,
  children,
}: {
  title: string;
  backHref: string;
  backLabel: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="mx-auto flex w-full max-w-5xl items-center p-4 pb-2 justify-between">
        <a
          href={backHref}
          aria-label={backLabel}
          className="flex size-12 shrink-0 items-center justify-center active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-[var(--color-foreground)]" aria-hidden="true">
            arrow_back
          </span>
        </a>
        <h2 className="text-[var(--color-foreground)] text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">
          {title}
        </h2>
        <div className="flex w-12 items-center justify-end">{action}</div>
      </div>
      {children}
    </div>
  );
}

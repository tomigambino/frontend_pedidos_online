'use client';

import { useTransition } from 'react';

/** Pantalla de error del panel, con un botón para volver a intentar. */
export function AdminError({ retry }: { retry: () => void }) {
  const [retrying, startTransition] = useTransition();

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center"
    >
      <span className="material-symbols-outlined mb-4 text-5xl text-muted" aria-hidden="true">
        cloud_off
      </span>
      <h1 className="mb-2 text-xl font-bold text-foreground">No pudimos cargar esta pantalla</h1>
      <p className="mb-6 text-muted">
        Puede ser un problema de conexión. Tu sesión sigue abierta: probá de nuevo en un momento.
      </p>
      <button
        type="button"
        disabled={retrying}
        onClick={() => startTransition(() => retry())}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-all active:scale-95 disabled:opacity-60"
      >
        {retrying ? 'Reintentando…' : 'Reintentar'}
      </button>
    </div>
  );
}

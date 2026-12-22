'use client';

import { useEffect, useState } from 'react';

/** Hora actual, que se renueva sola. Es null hasta montar, para no desfasar la hidratación. */
export function useNow(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, intervalMs);
    // En segundo plano el navegador frena los relojes: al volver se pone al día.
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [intervalMs]);

  return now;
}

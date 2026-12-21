/**
 * setInterval que sigue a su ritmo con la pestaña en segundo plano: el navegador
 * frena los temporizadores de una pestaña oculta, pero no los de un worker.
 * Devuelve la función para detenerlo.
 */
export function startBackgroundInterval(callback: () => void, ms: number): () => void {
  try {
    const url = URL.createObjectURL(
      new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }),
    );
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = callback;
    return () => worker.terminate();
  } catch {
    const interval = setInterval(callback, ms);
    return () => clearInterval(interval);
  }
}

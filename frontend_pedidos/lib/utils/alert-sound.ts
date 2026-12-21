let context: AudioContext | null = null;

/**
 * El navegador solo deja sonar después de que la persona toque la página. Se
 * llama en cada interacción; devuelve si el sonido quedó habilitado.
 */
export async function enableAlertSound(): Promise<boolean> {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') await context.resume();
    return context.state === 'running';
  } catch {
    return false;
  }
}

/** Tres tonos cortos. No hace nada si el sonido no está habilitado. */
export function playAlertSound(): void {
  if (context?.state !== 'running') return;
  const start = context.currentTime;
  [880, 1175, 1480].forEach((frequency, i) => {
    const at = start + i * 0.22;
    const oscillator = context!.createOscillator();
    const gain = context!.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.6, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    oscillator.connect(gain).connect(context!.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.21);
  });
}

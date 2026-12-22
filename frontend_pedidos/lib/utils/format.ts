import { APP_TIMEZONE } from '@/lib/utils/schedule';

const clockFormatter = new Intl.DateTimeFormat('es-AR', {
  timeZone: APP_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dayMonthFormatter = new Intl.DateTimeFormat('es-AR', {
  timeZone: APP_TIMEZONE,
  day: 'numeric',
  month: 'numeric',
});

export const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function formatPrice(price: number): string {
  return `$${price.toLocaleString('es-AR')}`;
}

/** Hora argentina en formato HH:mm. */
export function formatClock(date: string | Date): string {
  return clockFormatter.format(new Date(date));
}

/** Fecha y hora argentinas en formato corto: "22 Oct, 21:40". */
export function formatDateTime(date: string | Date): string {
  const parts = dayMonthFormatter.formatToParts(new Date(date));
  const part = (type: 'day' | 'month') =>
    Number(parts.find((p) => p.type === type)?.value);
  return `${part('day')} ${MONTHS_SHORT[part('month') - 1]}, ${formatClock(date)}`;
}

const DAY_MINUTES = 24 * 60;

/** Hace cuánto pasó algo, con la hora al lado: "hace 12 min" y "21:29". */
export function formatElapsed(date: string | Date, now: Date): { elapsed: string; at: string } {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(date).getTime()) / 60_000));
  if (minutes >= DAY_MINUTES) {
    const days = Math.floor(minutes / DAY_MINUTES);
    return { elapsed: `hace ${days} ${days === 1 ? 'día' : 'días'}`, at: formatDateTime(date) };
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const elapsed =
    minutes === 0
      ? 'recién'
      : `hace ${[hours > 0 && `${hours} h`, rest > 0 && `${rest} min`].filter(Boolean).join(' ')}`;
  return { elapsed, at: formatClock(date) };
}

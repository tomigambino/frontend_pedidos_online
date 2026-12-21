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

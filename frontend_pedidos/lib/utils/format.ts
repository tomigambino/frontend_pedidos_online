import { APP_TIMEZONE } from '@/lib/utils/schedule';

const clockFormatter = new Intl.DateTimeFormat('es-AR', {
  timeZone: APP_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatPrice(price: number): string {
  return `$${price.toLocaleString('es-AR')}`;
}

/** Hora argentina en formato HH:mm. */
export function formatClock(date: string | Date): string {
  return clockFormatter.format(new Date(date));
}

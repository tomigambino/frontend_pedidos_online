import type { DeliveryType } from '@/lib/api/orders';
import type { TenantConfigResponseDto } from '@/lib/api/tenants';

type TenantDelays = Pick<
  TenantConfigResponseDto,
  'pickupDelayMinutes' | 'deliveryDelayMinutes'
>;

export function getDelay(tenant: TenantDelays, deliveryType: DeliveryType): number {
  return deliveryType === 'ENVIO_DOMICILIO'
    ? tenant.deliveryDelayMinutes
    : tenant.pickupDelayMinutes;
}

/** La menor de las dos: con ella se sabe si todavía se puede pedir de alguna forma. */
export function getShortestDelay(tenant: TenantDelays): number {
  return Math.min(tenant.pickupDelayMinutes, tenant.deliveryDelayMinutes);
}

export function formatDelay(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest === 0 ? `${minutes / 60} h` : `${Math.floor(minutes / 60)} h ${rest} min`;
}

/** Texto de la demora para el menú, o null si el local no cargó ninguna. */
export function describeDelays(tenant: TenantDelays): string | null {
  const { pickupDelayMinutes: pickup, deliveryDelayMinutes: delivery } = tenant;
  if (pickup > 0 && pickup === delivery) return formatDelay(pickup);
  const parts = [
    pickup > 0 && `retiro ${formatDelay(pickup)}`,
    delivery > 0 && `envío ${formatDelay(delivery)}`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : null;
}

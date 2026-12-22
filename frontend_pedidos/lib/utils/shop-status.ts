import type { TenantConfigResponseDto } from '@/lib/api/tenants';
import { getShortestDelay } from '@/lib/utils/delay';
import { getTargetShift } from '@/lib/utils/schedule';

export type ShopStatusInput = Pick<
  TenantConfigResponseDto,
  'isOpen' | 'schedule' | 'pickupDelayMinutes' | 'deliveryDelayMinutes'
>;

export interface ShopStatus {
  kind: 'receiving' | 'off-hours' | 'closed';
  title: string;
  detail: string;
}

/** Si el local recibe pedidos ahora: combina el interruptor manual con los horarios. */
export function getShopStatus(tenant: ShopStatusInput, now: Date): ShopStatus {
  if (!tenant.isOpen) {
    return {
      kind: 'closed',
      title: 'Cerrado por vos',
      detail: 'No entran pedidos hasta que lo abras',
    };
  }

  const { regular, exceptions } = tenant.schedule;
  const shift = getTargetShift(regular, exceptions, getShortestDelay(tenant), now);

  if (!shift) {
    // Sin contar la demora se ve si el turno sigue, aunque ya no dé el tiempo de pedir.
    const current = getTargetShift(regular, exceptions, 0, now);
    return current && current.startDate <= now
      ? {
          kind: 'off-hours',
          title: 'Turno por terminar',
          detail: 'Ya pasó la hora del último pedido',
        }
      : {
          kind: 'off-hours',
          title: 'Fuera de horario',
          detail: 'No quedan turnos hoy: no entran pedidos',
        };
  }

  const range = `${shift.openingTime} a ${shift.closingTime}`;
  return shift.startDate <= now
    ? { kind: 'receiving', title: 'Recibiendo pedidos', detail: `Turno de ${range}` }
    : {
        kind: 'off-hours',
        title: 'Fuera de horario',
        detail: `Se puede pedir para el turno de ${range}`,
      };
}

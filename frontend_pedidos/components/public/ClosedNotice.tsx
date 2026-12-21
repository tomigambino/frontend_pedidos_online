'use client';

import { useEffect, useState } from 'react';
import type { TenantConfigResponseDto } from '@/lib/api/tenants';
import { getShortestDelay } from '@/lib/utils/delay';
import { formatSlot, getTargetShift } from '@/lib/utils/schedule';

// El cierre es un interruptor manual: el próximo turno es orientativo, no una
// hora de reapertura.
export function ClosedNotice({ tenant }: { tenant: TenantConfigResponseDto }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el reloj se lee post-mount para evitar mismatch de hidratación
    setNow(new Date());
  }, []);

  if (tenant.isOpen) return null;

  const target =
    now !== null
      ? getTargetShift(
          tenant.schedule.regular,
          tenant.schedule.exceptions,
          getShortestDelay(tenant),
          now,
        )
      : null;
  const nextShift =
    target !== null && now !== null && target.startDate > now ? target : null;

  return (
    <div className="px-4 pt-4 max-w-7xl mx-auto w-full">
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl bg-[var(--color-status-closed)] p-4 text-white"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          storefront
        </span>
        <div className="text-sm">
          <p className="font-bold">El local está cerrado y no recibe pedidos por ahora</p>
          {nextShift && (
            <p className="mt-1">
              Próximo turno según sus horarios: {formatSlot(nextShift)}. Puede cambiar.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

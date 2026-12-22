'use client';

import { useState, type ReactNode } from 'react';
import type { TenantConfigResponseDto } from '@/lib/api/tenants';
import { whatsappUrl } from '@/lib/utils/phone';
import { buildWeekSchedule, formatSlot } from '@/lib/utils/schedule';

export function InfoNegocioModal({
  tenant,
  trigger,
}: {
  tenant: TenantConfigResponseDto;
  trigger?: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const whatsappHref = whatsappUrl(tenant.whatsapp);
  const weekSchedule = isOpen
    ? buildWeekSchedule(tenant.schedule.regular, tenant.schedule.exceptions)
    : [];
  const hasAnyOpenDay = weekSchedule.some((d) => d.isOpen);

  return (
    <>
      {trigger ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-full h-full active:scale-95 transition-transform"
        >
          {trigger}
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="block -mt-8 mb-8 text-white/70 hover:text-white text-sm font-medium transition-colors underline underline-offset-4"
        >
          Ver info del negocio
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--color-foreground)]">
                {tenant.name}
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4">
              {tenant.address && (
                <div>
                  <p className="text-sm text-[var(--color-muted)]">Dirección</p>
                  <p className="text-[var(--color-foreground)]">{tenant.address}</p>
                </div>
              )}

              <div>
                <p className="text-sm text-[var(--color-muted)]">Horarios</p>
                <div className="space-y-1 mt-1">
                  {weekSchedule
                    .filter((d) => d.isOpen)
                    .map((d) => (
                      <p key={d.dayOfWeek} className="text-[var(--color-foreground)] text-sm">
                        {d.label}:{' '}
                        {d.slots.map((slot, i) => (
                          <span key={`${d.dayOfWeek}-${i}`}>
                            {i > 0 ? ', ' : ''}
                            {formatSlot(slot)}
                          </span>
                        ))}
                      </p>
                    ))}
                  {!hasAnyOpenDay && (
                    <p className="text-[var(--color-muted)] text-sm">No disponible</p>
                  )}
                </div>
              </div>

              {whatsappHref && (
                <div>
                  <p className="text-sm text-[var(--color-muted)]">WhatsApp</p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-primary)] hover:underline"
                  >
                    {tenant.whatsapp}
                  </a>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-semibold"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
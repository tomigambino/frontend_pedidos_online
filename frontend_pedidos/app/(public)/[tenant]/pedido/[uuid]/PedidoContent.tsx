'use client';

import { useEffect, useState, useCallback } from 'react';
import { PublicHeader } from '@/components/public/PublicHeader';
import { WhatsappIcon } from '@/components/ui/WhatsappIcon';
import { type OrderResponseDto } from '@/lib/api/orders';
import { type TenantConfigResponseDto } from '@/lib/api/tenants';
import { getShortestDelay } from '@/lib/utils/delay';
import {
  formatSlot,
  getEffectiveDaySchedule,
  getTargetShift,
  getZonedDateKey,
} from '@/lib/utils/schedule';
import { useOrderTracking } from '@/hooks/useOrderTracking';
import { clearActiveOrder, readActiveOrder } from '@/lib/utils/active-order';
import { formatClock, formatPrice } from '@/lib/utils/format';
import { getTotalLines } from '@/lib/utils/order-totals';
import { formatOrderCode } from '@/lib/utils/order-code';

const STEPS = ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO'] as const;
const TERMINAL_NEGATIVE = ['CANCELADO', 'NO_RETIRADO'];

const STEP_ICONS: Record<string, string> = {
  PENDIENTE: 'receipt_long',
  EN_PREPARACION: 'restaurant',
  LISTO: 'task_alt',
  ENTREGADO: 'handshake',
};

const STEP_LABELS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'Preparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
};

const STATUS_INFO: Record<string, { title: string; description: string }> = {
  PENDIENTE: { title: 'Pedido recibido', description: 'Estamos procesando tu pedido.' },
  EN_PREPARACION: { title: 'Preparando tu pedido', description: 'Estamos preparando tus productos con los mejores ingredientes.' },
  LISTO: { title: 'Pedido listo', description: 'Tu pedido está listo.' },
  ENTREGADO: { title: 'Pedido entregado', description: 'Gracias por tu compra.' },
};

export function PedidoContent({
  slug,
  order: initialOrder,
  tenant,
}: {
  slug: string;
  order: OrderResponseDto;
  tenant: TenantConfigResponseDto;
}) {
  const { status, estimatedReadyAt, reconnecting } = useOrderTracking(
    slug,
    initialOrder.trackingUuid,
    initialOrder,
  );
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el reloj se lee post-mount para evitar mismatch de hidratación
    setNow(new Date());
  }, []);

  const isTerminalNegative = TERMINAL_NEGATIVE.includes(status);
  const isTerminal = status === 'ENTREGADO' || isTerminalNegative;
  const currentStepIndex = STEPS.indexOf(status as typeof STEPS[number]);

  const target = now
    ? getTargetShift(
        tenant.schedule.regular,
        tenant.schedule.exceptions,
        getShortestDelay(tenant),
        now,
      )
    : null;
  const fallbackLabel = now
    ? getEffectiveDaySchedule(
        tenant.schedule.regular,
        tenant.schedule.exceptions,
        getZonedDateKey(now),
      ).slots.map(formatSlot).join(', ')
    : '';
  const scheduleLabel = target ? formatSlot(target) : fallbackLabel;

  useEffect(() => {
    if (!isTerminal) return;
    if (readActiveOrder(slug) === initialOrder.trackingUuid) {
      clearActiveOrder(slug);
    }
  }, [slug, initialOrder.trackingUuid, isTerminal]);

  const [showCopied, setShowCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  }, []);

  const whatsappMessage = tenant.whatsapp
    ? `https://wa.me/${tenant.whatsapp}?text=${encodeURIComponent(
        `¡Hola! Quisiera consultar sobre mi pedido ${formatOrderCode(initialOrder)} (${tenant.name}).`,
      )}`
    : null;

  const statusInfo = STATUS_INFO[status] ?? { title: 'Estado actual', description: '' };

  return (
    <div className={`relative flex min-h-screen w-full flex-col ${tenant.secondaryColor ? 'bg-[var(--color-secondary)]/10' : 'bg-gray-50'}`}>
      <PublicHeader title={tenant.name} backHref={`/${slug}/menu`} backLabel="Volver al menú" />

      <main className="flex-1 px-4 py-6 pb-36 max-w-lg mx-auto w-full">
        {isTerminalNegative ? (
          <section className="mb-6">
            <div className="bg-white rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50 text-center">
              <span className="material-symbols-outlined text-5xl text-red-500 mb-4 block">
                {status === 'CANCELADO' ? 'cancel' : 'do_not_disturb_on'}
              </span>
              <h2 className="text-[var(--color-foreground)] text-xl font-bold mb-2">
                {status === 'CANCELADO' ? 'Pedido cancelado' : 'No retirado'}
              </h2>
              {initialOrder.cancellationReason && (
                <p className="text-[var(--color-muted)] text-sm">
                  {initialOrder.cancellationReason}
                </p>
              )}
            </div>
          </section>
        ) : (
          <section className="mb-6">
            <div className="bg-white rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50">
              <div className="flex items-center justify-between mb-8 relative">
                <div className="absolute top-5 left-0 w-full h-[2px] bg-gray-100 -z-0" />
                <div
                  className="absolute top-5 left-0 h-[2px] bg-[var(--color-primary)] -z-0 transition-all"
                  style={{
                    width: currentStepIndex >= 0
                      ? `${(currentStepIndex / (STEPS.length - 1)) * 100}%`
                      : '0%',
                  }}
                />
                {STEPS.map((step, i) => {
                  const isCompleted = i < currentStepIndex;
                  const isActive = i === currentStepIndex;
                  return (
                    <div key={step} className="flex flex-col items-center gap-2 relative z-10">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center relative ${
                          isCompleted || isActive
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-gray-100 text-[var(--color-muted)]'
                        }`}
                      >
                        {isCompleted ? (
                          <span
                            className="material-symbols-outlined text-sm"
                            style={{ fontVariationSettings: '"FILL" 1' }}
                          >
                            check
                          </span>
                        ) : (
                          <span className="material-symbols-outlined text-sm">
                            {STEP_ICONS[step]}
                          </span>
                        )}
                        {isActive && (
                          <span className="absolute inset-0 rounded-full animate-ping bg-[var(--color-primary)]/30" />
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-semibold text-center leading-tight ${
                          isActive
                            ? 'text-[var(--color-primary)]'
                            : isCompleted
                              ? 'text-[var(--color-foreground)]'
                              : 'text-[var(--color-muted)]'
                        }`}
                      >
                        {STEP_LABELS[step]}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-center">
                <h2 className="text-[var(--color-foreground)] text-xl font-bold mb-2">
                  {statusInfo.title}
                </h2>
                <p className="text-[var(--color-muted)] text-sm">{statusInfo.description}</p>
                {status === 'EN_PREPARACION' && estimatedReadyAt && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)]/10 px-4 py-2 font-bold text-[var(--color-foreground)]">
                    <span className="material-symbols-outlined text-[var(--color-primary)]" aria-hidden="true">
                      schedule
                    </span>
                    {initialOrder.deliveryType === 'ENVIO_DOMICILIO' ? 'Llega' : 'Listo'} aprox.{' '}
                    {formatClock(estimatedReadyAt)}
                  </p>
                )}
                {reconnecting && (
                  <p role="status" className="mt-3 text-xs text-[var(--color-muted)]">
                    Reconectando para actualizar el estado…
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="flex gap-4 mb-4">
          <div className="flex-1 bg-white rounded-xl p-4 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50">
            <p className="text-[10px] font-semibold text-[var(--color-muted)] tracking-widest mb-1">
              SEGUIMIENTO
            </p>
            <div className="flex items-center justify-between">
              <p className="text-[var(--color-foreground)] font-bold text-lg">
                {formatOrderCode(initialOrder)}
              </p>
              <button
                onClick={handleCopy}
                aria-label="Copiar link de seguimiento"
                className="p-2 hover:bg-gray-50 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined text-[var(--color-primary)]" aria-hidden="true">
                  content_copy
                </span>
              </button>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-xl p-4 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50">
            <p className="text-[10px] font-semibold text-[var(--color-muted)] tracking-widest mb-1">
              CLIENTE
            </p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[var(--color-primary)] text-sm">
                  person
                </span>
              </div>
              <p className="text-[var(--color-foreground)] font-semibold text-sm truncate">
                {initialOrder.customer.name}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50 mb-4">
          <p className="text-[10px] font-semibold text-[var(--color-muted)] tracking-widest mb-2">
            {initialOrder.deliveryType === 'ENVIO_DOMICILIO' ? 'DIRECCIÓN DE ENTREGA' : 'RETIRO EN LOCAL'}
          </p>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[var(--color-primary)]">
                location_on
              </span>
            </div>
            <div>
              <p className="text-[var(--color-foreground)] text-sm">
                {initialOrder.deliveryType === 'ENVIO_DOMICILIO'
                  ? initialOrder.delivery?.address ?? 'Dirección no especificada'
                  : `Retirás en ${tenant.address || 'el local'}`}
              </p>
              {initialOrder.delivery?.notes && (
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  {initialOrder.delivery.notes}
                </p>
              )}
            </div>
          </div>
        </div>

        <section className="mb-6">
          <div className="bg-white rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-[var(--color-foreground)] font-bold text-base">
                Resumen del Pedido
              </h3>
              <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-[10px] font-bold px-2 py-0.5 rounded-full">
                {initialOrder.items.length} {initialOrder.items.length === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>
            <div className="p-4 space-y-4">
              {initialOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[var(--color-muted)] text-xl">
                        restaurant
                      </span>
                    </div>
                    <div>
                      <p className="text-[var(--color-foreground)] text-sm font-semibold">
                        {item.quantity}x {item.name}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {formatPrice(item.price)} c/u
                      </p>
                    </div>
                  </div>
                  <span className="text-[var(--color-foreground)] text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 space-y-2">
              {getTotalLines(initialOrder).map((line, i) => (
                <div key={i} className="flex justify-between gap-4 text-sm text-[var(--color-muted)]">
                  <span>{line.label}</span>
                  <span className="font-medium text-[var(--color-foreground)]">{line.value}</span>
                </div>
              ))}
              <div className="flex justify-between items-center">
                <span className="text-[var(--color-foreground)] font-bold text-base">Total</span>
                <span className="text-xl font-extrabold text-[var(--color-primary)]">
                  {formatPrice(initialOrder.total)}
                </span>
              </div>
              {initialOrder.cashAmount !== null && (
                <p className="text-sm text-[var(--color-muted)]">
                  Pagás con {formatPrice(initialOrder.cashAmount)}. Vuelto:{' '}
                  {formatPrice(initialOrder.cashAmount - initialOrder.total)}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="mb-6">
          <div className="bg-white rounded-xl p-5 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50">
            <h3 className="text-[var(--color-foreground)] font-bold text-base mb-4">
              Información del Negocio
            </h3>
            {tenant.address && (
              <div className="flex items-start gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[var(--color-primary)]">
                    location_on
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[var(--color-muted)] tracking-widest">
                    DIRECCIÓN DEL LOCAL
                  </p>
                  <p className="text-[var(--color-foreground)] text-sm">{tenant.address}</p>
                </div>
              </div>
            )}
            {scheduleLabel && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[var(--color-primary)]">
                    schedule
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[var(--color-muted)] tracking-widest">
                    HORARIO DE ATENCIÓN
                  </p>
                  <p className="text-[var(--color-foreground)] text-sm">{scheduleLabel}</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {showCopied && (
        <div className="fixed top-20 left-1/2 z-50 bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg toast-fade">
          Seguimiento copiado correctamente
        </div>
      )}

      <style>{`
        .toast-fade {
          animation: toastFade 2s ease-in-out forwards;
        }
        @keyframes toastFade {
          0% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          15% { opacity: 1; transform: translateX(-50%) translateY(0); }
          75% { opacity: 1; transform: translateX(-50%) translateY(0); }
          100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
        }
      `}</style>

      {whatsappMessage && (
        <div className="fixed bottom-0 left-0 w-full p-4 bg-white/80 backdrop-blur-md border-t border-gray-100">
          <div className="max-w-lg mx-auto">
            <a
              href={whatsappMessage}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 bg-[#25D366] text-white rounded-xl font-bold text-base shadow-lg active:scale-95 transition-all hover:brightness-105"
            >
              <WhatsappIcon className="w-6 h-6" />
              Contactar por WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

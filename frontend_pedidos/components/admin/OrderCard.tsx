'use client';

import { useState } from 'react';
import type { TenantConfigResponseDto } from '@/lib/api/tenants';
import {
  addEstimatedMinutes,
  getWhatsappLink,
  updateOrderPayment,
  updateOrderStatus,
  type OrderResponseDto,
  type OrderStatus,
} from '@/lib/api/orders';
import { ACTIONS, VARIANT_CLASSES, type OrderAction } from '@/lib/order-actions';
import {
  DELIVERY_LABELS,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
  TERMINAL_STATES,
} from '@/lib/order-labels';
import { formatDelay, getDelay } from '@/lib/utils/delay';
import { formatClock, formatDateTime, formatElapsed, formatPrice } from '@/lib/utils/format';
import { getTotalLines } from '@/lib/utils/order-totals';
import { formatOrderCode } from '@/lib/utils/order-code';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Toast, useToast } from '@/components/admin/Toast';
import { OrderEstimate } from '@/components/admin/OrderEstimate';
import { OrderPayment } from '@/components/admin/OrderPayment';
import { WhatsappIcon } from '@/components/ui/WhatsappIcon';

export function OrderCard({
  order,
  now,
  tenant,
  tenantSlug,
  onUpdated,
  onPrint,
}: {
  order: OrderResponseDto;
  now: Date | null;
  tenant: TenantConfigResponseDto;
  tenantSlug: string;
  onUpdated: (updated: OrderResponseDto) => void;
  onPrint: (order: OrderResponseDto) => void;
}) {
  const [loadingNext, setLoadingNext] = useState<OrderStatus | null>(null);
  const [toConfirm, setToConfirm] = useState<OrderAction | null>(null);
  const [saving, setSaving] = useState(false);
  const [minutes, setMinutes] = useState(() => getDelay(tenant, order.deliveryType));
  const [sendingWa, setSendingWa] = useState(false);
  const address = order.delivery?.address ?? order.customer.address;
  const totalLines = getTotalLines(order);
  const isTerminal = TERMINAL_STATES.includes(order.status);
  const isScheduled = order.desiredDeliveryTime !== null;
  const waiting = !isTerminal && now ? formatElapsed(order.createdAt, now) : null;
  const { toast, show } = useToast();

  async function handleWhatsapp() {
    setSendingWa(true);
    try {
      const { url } = await getWhatsappLink(tenantSlug, order.id);
      window.open(url, '_blank');
    } catch (e) {
      const message =
        e instanceof Error && e.message && e.message !== 'Error desconocido'
          ? e.message
          : 'No se pudo generar el link de WhatsApp';
      show(message, 'error');
    } finally {
      setSendingWa(false);
    }
  }

  async function save(request: Promise<OrderResponseDto>) {
    setSaving(true);
    try {
      onUpdated(await request);
    } catch (e) {
      const message =
        e instanceof Error && e.message && e.message !== 'Error desconocido'
          ? e.message
          : 'No se pudo actualizar el pedido';
      show(message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(next: OrderStatus) {
    setLoadingNext(next);
    const confirmsEstimate = next === 'EN_PREPARACION' && !isScheduled && minutes > 0;
    await save(
      updateOrderStatus(tenantSlug, order.id, {
        status: next,
        ...(confirmsEstimate && { estimatedMinutes: minutes }),
      }),
    );
    setLoadingNext(null);
  }

  return (
    <>
      <article
      className={`rounded-xl p-4 sm:p-5 flex flex-col gap-4 transition-all duration-300 ${
        isTerminal
          ? 'bg-slate-50/50 opacity-75 border border-dashed border-gray-100'
          : 'bg-white border border-gray-100 shadow-sm group hover:shadow-lg hover:translate-y-[-4px]'
      }`}
    >
      <div className="flex justify-between items-start gap-4 pb-3 border-b border-gray-100">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-1">
            <span className="text-xl font-extrabold text-foreground">
              {formatOrderCode(order)}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${STATUS_BADGE_CLASSES[order.status]}`}
            >
              {STATUS_LABELS[order.status]}
            </span>
          </div>
          <p className="text-sm font-medium text-muted flex items-center gap-1.5">
            <span className="material-symbols-outlined text-lg">schedule</span>
            {waiting ? (
              <span>
                <span className="font-bold text-foreground first-letter:uppercase inline-block">
                  {waiting.elapsed}
                </span>{' '}
                · {waiting.at}
              </span>
            ) : isTerminal ? (
              `Finalizado ${formatDateTime(order.updatedAt)}`
            ) : (
              formatDateTime(order.createdAt)
            )}
          </p>
          {order.desiredDeliveryTime && (
            <p className="mt-1 text-sm font-bold text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-lg">alarm</span>
              {order.deliveryType === 'RETIRO_LOCAL' ? 'Retiro programado' : 'Entrega programada'}:{' '}
              {formatDateTime(order.desiredDeliveryTime)}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className={`text-xl font-semibold mb-1 whitespace-nowrap ${isTerminal ? 'text-slate-400' : 'text-primary'}`}>
            {formatPrice(order.total)}
          </p>
          <p className="text-[11px] font-bold text-muted uppercase whitespace-nowrap">
            {DELIVERY_LABELS[order.deliveryType]}
          </p>
        </div>
      </div>

      <div className="flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="mb-3 min-w-0 space-y-0.5 text-sm text-muted">
            <h3 className="text-lg font-semibold leading-tight break-words text-foreground">
              {order.customer.name}
            </h3>
            <a
              href={`tel:${order.customer.phone.replace(/[^\d+]/g, '')}`}
              className="w-fit flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-lg">call</span>
              {order.customer.phone}
            </a>
            {address && (
              <p className="flex items-start gap-1.5">
                <span className="material-symbols-outlined text-lg">location_on</span>
                <span className="min-w-0 break-words">{address}</span>
              </p>
            )}
            {order.delivery?.notes && (
              <p className="flex items-start gap-1.5">
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  info
                </span>
                <span className="min-w-0 break-words font-medium text-foreground">
                  {order.delivery.notes}
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onPrint(order)}
            aria-label="Imprimir comanda"
            title="Imprimir comanda o recibo"
            className="size-10 shrink-0 rounded-full bg-black/5 text-muted flex items-center justify-center transition-colors hover:text-primary"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">print</span>
          </button>
        </div>
        <ul className="space-y-1 text-base font-medium text-foreground">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              <span className="shrink-0 font-extrabold">{item.quantity}x</span>
              <span className="min-w-0 break-words">{item.name}</span>
            </li>
          ))}
        </ul>
        {order.notes && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400 bg-amber-100 px-3 py-2 text-base font-semibold text-amber-950">
            <span className="material-symbols-outlined text-xl" aria-hidden="true">warning</span>
            <span className="min-w-0 break-words">{order.notes}</span>
          </p>
        )}
      </div>

      {totalLines.length > 0 && (
        <dl className="space-y-1 text-sm text-muted">
          {totalLines.map((line, i) => (
            <div key={i} className="flex justify-between gap-4">
              <dt>{line.label}</dt>
              <dd className="font-medium text-foreground">{line.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <OrderPayment
        order={order}
        disabled={saving}
        onChange={(paid) => save(updateOrderPayment(tenantSlug, order.id, paid))}
      />

      {order.status === 'PENDIENTE' && !isScheduled && (
        <OrderEstimate
          label="Demora"
          value={minutes > 0 ? formatDelay(minutes) : 'Sin estimar'}
          canSubtract={minutes > 10}
          disabled={saving}
          onAdd={(step) => setMinutes((prev) => Math.min(600, prev + step))}
        />
      )}
      {order.status === 'EN_PREPARACION' && !isScheduled && (
        <OrderEstimate
          label={order.deliveryType === 'ENVIO_DOMICILIO' ? 'Llega aprox.' : 'Listo aprox.'}
          value={order.estimatedReadyAt ? formatClock(order.estimatedReadyAt) : 'Sin estimar'}
          canSubtract={order.estimatedReadyAt !== null}
          disabled={saving}
          onAdd={(step) => save(addEstimatedMinutes(tenantSlug, order.id, step))}
        />
      )}

      {!isTerminal && (
        <div className="flex items-center gap-2 sm:gap-3">
          {ACTIONS[order.status].map((action) => (
            <button
              key={action.next}
              type="button"
              disabled={saving}
              onClick={() => (action.confirm ? setToConfirm(action) : handleAction(action.next))}
              className={`${VARIANT_CLASSES[action.variant]} ${
                action.variant === 'danger'
                  ? 'flex-shrink-0 px-3 gap-1.5 text-sm'
                  : 'flex-1'
              } flex items-center justify-center gap-2 py-3 rounded-lg font-semibold sm:tracking-wider whitespace-nowrap transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loadingNext === action.next ? (
                <span className="material-symbols-outlined text-lg animate-spin">
                  progress_activity
                </span>
              ) : (
                <span className={`material-symbols-outlined ${
                  action.variant === 'danger' ? 'text-lg' : 'text-xl'
                }`}>{action.icon}</span>
              )}
              {action.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleWhatsapp}
            disabled={sendingWa}
            aria-label="Enviar por WhatsApp"
            title="Enviar por WhatsApp"
            className="flex-shrink-0 h-12 w-12 rounded-lg bg-[#25D366]/10 text-[#25D366] flex items-center justify-center transition-all hover:bg-[#25D366] hover:text-white active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center">
              {sendingWa ? (
                <span className="material-symbols-outlined text-xl animate-spin">
                  progress_activity
                </span>
              ) : (
                <WhatsappIcon className="w-6 h-6" />
              )}
            </span>
          </button>
        </div>
      )}
    </article>
      {toConfirm?.confirm && (
        <ConfirmModal
          title={toConfirm.confirm.title}
          message={`${formatOrderCode(order)} de ${order.customer.name}. ${toConfirm.confirm.message}`}
          confirmLabel={toConfirm.confirm.label}
          cancelLabel="Volver"
          onConfirm={() => {
            setToConfirm(null);
            void handleAction(toConfirm.next);
          }}
          onCancel={() => setToConfirm(null)}
        />
      )}
      <Toast toast={toast} />
    </>
  );
}

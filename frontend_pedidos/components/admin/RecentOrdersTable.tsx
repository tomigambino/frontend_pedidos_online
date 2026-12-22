'use client';

import { Fragment, useState } from 'react';
import Link from 'next/link';
import { getWhatsappLink, type OrderResponseDto } from '@/lib/api/orders';
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from '@/lib/order-labels';
import { formatPrice } from '@/lib/utils/format';
import { formatOrderCode } from '@/lib/utils/order-code';
import { Toast, useToast } from '@/components/admin/Toast';
import { WhatsappIcon } from '@/components/ui/WhatsappIcon';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return `Hace ${Math.floor(hours / 24)} d`;
}

export function RecentOrdersTable({
  orders,
  todayIds,
  tenantSlug,
}: {
  /** Del más nuevo al más viejo. */
  orders: OrderResponseDto[];
  /** Los que entraron en la jornada actual. */
  todayIds: string[];
  tenantSlug: string;
}) {
  const [sendingWaId, setSendingWaId] = useState<string | null>(null);
  const { toast, show } = useToast();
  const firstOldIndex = orders.findIndex((order) => !todayIds.includes(order.id));

  async function handleWhatsapp(order: OrderResponseDto) {
    setSendingWaId(order.id);
    try {
      const { url } = await getWhatsappLink(tenantSlug, order.id);
      window.open(url, '_blank');
    } catch {
      show('No se pudo generar el link de WhatsApp', 'error');
    } finally {
      setSendingWaId(null);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-4 sm:px-6 py-5 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-xl font-bold text-foreground">Pedidos Recientes</h3>
        <Link href="/admin/pedidos" className="text-primary font-semibold text-sm hover:underline">
          Ver todos
        </Link>
      </div>

      <div>
        {orders.length === 0 ? (
          <p className="px-6 py-10 text-center text-muted">No hay pedidos recientes.</p>
        ) : (
          orders.map((order, i) => (
            <Fragment key={order.id}>
              {i === firstOldIndex && (
                <h4 className="border-t border-gray-100 bg-black/[0.03] px-4 py-2 text-sm font-semibold text-muted first:border-t-0 sm:px-6">
                  De días anteriores
                </h4>
              )}
              <div
                className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6 hover:bg-black/[0.02] transition-colors border-t border-gray-100 first:border-t-0"
              >
                <Link href="/admin/pedidos" className="flex flex-1 min-w-0 items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary hidden sm:flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-xl">receipt_long</span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="min-w-0 truncate font-semibold text-foreground">
                        {formatOrderCode(order)} · {order.customer.name}
                      </p>
                      <p className="shrink-0 font-bold text-foreground">{formatPrice(order.total)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="min-w-0 text-xs tracking-tight text-muted sm:text-sm sm:tracking-normal">
                        {order.items.length} {order.items.length === 1 ? 'producto' : 'productos'} ·{' '}
                        {timeAgo(order.createdAt)}
                      </p>
                      <span
                        className={`shrink-0 whitespace-nowrap text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE_CLASSES[order.status]}`}
                      >
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => handleWhatsapp(order)}
                  disabled={sendingWaId === order.id}
                  aria-label="Enviar por WhatsApp"
                  title="Enviar por WhatsApp"
                  className="shrink-0 size-10 rounded-full bg-[#25D366]/10 text-[#25D366] flex items-center justify-center transition-all hover:bg-[#25D366] hover:text-white active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center justify-center">
                    {sendingWaId === order.id ? (
                      <span className="material-symbols-outlined text-lg animate-spin">
                        progress_activity
                      </span>
                    ) : (
                      <WhatsappIcon className="w-5 h-5" />
                    )}
                  </span>
                </button>
              </div>
            </Fragment>
          ))
        )}
      </div>
      <Toast toast={toast} />
    </div>
  );
}
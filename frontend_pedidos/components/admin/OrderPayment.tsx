import type { OrderResponseDto } from '@/lib/api/orders';
import { PAYMENT_LABELS } from '@/lib/order-labels';
import { isCashAmountMissing } from '@/lib/utils/cash';
import { formatDateTime, formatPrice } from '@/lib/utils/format';

/** Cómo paga el cliente, el vuelto y si ya está cobrado. */
export function OrderPayment({
  order,
  disabled,
  onChange,
}: {
  order: OrderResponseDto;
  disabled: boolean;
  onChange: (paid: boolean) => void;
}) {
  const isPaid = order.paidAt !== null;
  const canCharge = order.status !== 'CANCELADO' && order.status !== 'NO_RETIRADO';

  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-semibold text-foreground">
          <span className="material-symbols-outlined text-lg text-muted">payments</span>
          {PAYMENT_LABELS[order.paymentMethod]}
        </p>
        {order.cashAmount !== null && (
          <p className="text-muted">
            {isPaid ? 'Pagó' : 'Paga'} con {formatPrice(order.cashAmount)} ·{' '}
            <span className="whitespace-nowrap text-base font-bold text-foreground">
              Vuelto {formatPrice(order.cashAmount - order.total)}
            </span>
          </p>
        )}
        {canCharge && isCashAmountMissing(order) && (
          <p className="text-muted">No indicó con cuánto paga</p>
        )}
        {isPaid && (
          <p className="text-status-open font-medium">Cobrado {formatDateTime(order.paidAt!)}</p>
        )}
      </div>
      {(isPaid || canCharge) && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(!isPaid)}
          className={`shrink-0 h-10 px-3 rounded-lg text-sm font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            isPaid
              ? 'text-muted hover:text-foreground'
              : 'border border-status-open text-status-open hover:bg-status-open/10'
          }`}
        >
          {isPaid ? 'Deshacer' : 'Marcar cobrado'}
        </button>
      )}
    </div>
  );
}

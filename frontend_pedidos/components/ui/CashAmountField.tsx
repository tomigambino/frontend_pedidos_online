import { getCashError, parseCashAmount } from '@/lib/utils/cash';
import { formatPrice } from '@/lib/utils/format';

/** "¿Con cuánto paga?" para llevar el vuelto justo. Se usa en el checkout y en el panel. */
export function CashAmountField({
  label,
  value,
  total,
  onChange,
}: {
  label: string;
  value: number | null;
  total: number;
  onChange: (value: number | null) => void;
}) {
  const error = getCashError(value, total);

  return (
    <div>
      <label className="block text-sm font-semibold text-[var(--color-muted)] mb-2">
        {label} (Opcional)
        <input
          type="text"
          inputMode="numeric"
          value={value === null ? '' : formatPrice(value)}
          onChange={(e) => onChange(parseCashAmount(e.target.value.slice(0, 14)))}
          placeholder="Ej: $20.000"
          aria-invalid={error !== null}
          className="mt-2 w-full h-12 rounded-xl border border-gray-200 px-4 text-[var(--color-foreground)] text-base font-normal outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-colors"
        />
      </label>
      {error ? (
        <p className="text-red-600 text-xs">{error}</p>
      ) : (
        value !== null &&
        total > 0 && (
          <p className="text-sm text-[var(--color-muted)]">
            Vuelto:{' '}
            <span className="font-bold text-[var(--color-foreground)]">
              {formatPrice(value - total)}
            </span>
          </p>
        )
      )}
    </div>
  );
}

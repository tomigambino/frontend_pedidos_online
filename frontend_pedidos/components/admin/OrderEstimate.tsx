const STEPS = [-10, 10, 20];

/** Hora estimada del pedido con botones rápidos para sumar o restar minutos. */
export function OrderEstimate({
  label,
  value,
  canSubtract,
  disabled,
  onAdd,
}: {
  label: string;
  value: string;
  canSubtract: boolean;
  disabled: boolean;
  onAdd: (minutes: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-black/5 px-3 py-2 text-sm">
      <p className="text-muted">
        {label} <span className="block font-bold text-foreground">{value}</span>
      </p>
      <div className="flex gap-1.5 shrink-0">
        {STEPS.map((step) => (
          <button
            key={step}
            type="button"
            disabled={disabled || (step < 0 && !canSubtract)}
            onClick={() => onAdd(step)}
            aria-label={`${step < 0 ? 'Restar' : 'Sumar'} ${Math.abs(step)} minutos`}
            className="h-10 min-w-11 px-2 rounded-lg bg-white border border-black/10 font-semibold text-foreground transition-all hover:border-primary hover:text-primary active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {step > 0 ? `+${step}` : `−${-step}`}
          </button>
        ))}
      </div>
    </div>
  );
}

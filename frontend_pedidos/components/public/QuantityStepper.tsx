/** Control − / cantidad / + del menú y del carrito. Con cantidad 1, el − quita el producto. */
export function QuantityStepper({
  name,
  quantity,
  onChange,
  onRemove,
  canIncrease = true,
}: {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  onRemove: () => void;
  canIncrease?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center rounded-full bg-gray-100">
      <button
        type="button"
        onClick={() => (quantity === 1 ? onRemove() : onChange(quantity - 1))}
        aria-label={quantity === 1 ? `Quitar ${name} del carrito` : `Disminuir cantidad de ${name}`}
        className="flex size-11 items-center justify-center rounded-full text-[var(--color-primary)] active:scale-90 transition-transform"
      >
        <span className="material-symbols-outlined" aria-hidden="true">remove</span>
      </button>
      <span className="min-w-9 text-center text-base font-bold text-[var(--color-foreground)]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={!canIncrease}
        aria-label={`Aumentar cantidad de ${name}`}
        className="flex size-11 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] active:scale-90 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        <span className="material-symbols-outlined" aria-hidden="true">add</span>
      </button>
    </div>
  );
}

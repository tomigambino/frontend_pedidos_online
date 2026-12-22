/** Botones para cambiar o quitar una imagen ya cargada. */
export function ImageActions({
  name,
  onChange,
  onRemove,
  disabled,
}: {
  /** Qué imagen es, para los lectores de pantalla. Ejemplo: "logo". */
  name: string;
  onChange: () => void;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={onChange}
        disabled={disabled}
        aria-label={`Cambiar ${name}`}
        className="h-11 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-40"
      >
        Cambiar
      </button>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Quitar ${name}`}
        className="h-11 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-40"
      >
        Quitar
      </button>
    </div>
  );
}

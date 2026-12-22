export type MoveControls = {
  onMove: (id: string, step: -1 | 1) => void;
  disabled: boolean;
};

/** Flechas para subir o bajar un elemento del menú. */
export function MoveButtons({
  id,
  name,
  isFirst,
  isLast,
  controls: { onMove, disabled },
}: {
  id: string;
  name: string;
  isFirst: boolean;
  isLast: boolean;
  controls: MoveControls;
}) {
  const buttons = [
    { step: -1, label: 'Subir', icon: 'arrow_upward', atEdge: isFirst },
    { step: 1, label: 'Bajar', icon: 'arrow_downward', atEdge: isLast },
  ] as const;

  return (
    <div className="flex">
      {buttons.map(({ step, label, icon, atEdge }) => (
        <button
          key={step}
          type="button"
          disabled={disabled || atEdge}
          onClick={() => onMove(id, step)}
          aria-label={`${label} ${name}`}
          title={label}
          className="flex size-11 items-center justify-center text-muted hover:bg-black/5 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined">{icon}</span>
        </button>
      ))}
    </div>
  );
}

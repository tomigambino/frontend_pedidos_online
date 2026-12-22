export function StatusBadge({
  isOpen,
  scheduleLabel,
}: {
  isOpen: boolean;
  scheduleLabel: string | null;
}) {
  const hours = scheduleLabel ? `Hoy ${scheduleLabel}` : isOpen ? null : 'Cerrado hoy';
  // Con más de un turno no entra en una línea en el celular: el horario pasa abajo.
  const hoursBelow = scheduleLabel?.includes(',') ?? false;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span
        className={`${
          isOpen
            ? 'bg-[var(--color-status-open)]'
            : 'bg-[var(--color-status-closed)]'
        } text-white px-4 py-1.5 rounded-full text-sm font-semibold tracking-wider flex items-center gap-2`}
      >
        {isOpen && <span className="w-2 h-2 bg-white rounded-full animate-pulse" />}
        <span>
          {isOpen ? 'ABIERTO' : 'CERRADO'}
          {hours && <span className={hoursBelow ? 'hidden sm:inline' : ''}> • {hours}</span>}
        </span>
      </span>
      {hoursBelow && (
        <span className="text-sm font-medium text-[var(--color-foreground)] sm:hidden">{hours}</span>
      )}
    </div>
  );
}

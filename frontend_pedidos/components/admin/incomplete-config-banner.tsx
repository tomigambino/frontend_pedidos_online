/** Nombra las secciones con datos sin cargar y lleva a cada una. */
export function IncompleteConfigBanner({
  sections,
  onSelect,
}: {
  sections: { id: string; label: string }[];
  onSelect: (id: string) => void;
}) {
  if (sections.length === 0) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-1 text-sm text-amber-800">
      <span className="py-2">Te falta completar:</span>
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => onSelect(section.id)}
          className="min-h-11 font-bold underline underline-offset-2"
        >
          {section.label}
        </button>
      ))}
    </div>
  );
}

import {
  SectionActions,
  SectionHeader,
  inputClass,
  inputMissingClass,
  labelClass,
  type SectionProps,
} from './section-ui';

export function GeneralInfo({
  id,
  form,
  updateField,
  editing,
  sectionKey,
  editingSection,
  onEdit,
  onCancel,
  onConfirm,
  saving,
}: SectionProps) {
  return (
    <section id={id} className="bg-white rounded-xl border border-black/5 shadow-sm p-6 scroll-mt-24">
      <SectionHeader
        icon="badge"
        title="Información General"
        sectionKey={sectionKey}
        editingSection={editingSection}
        onEdit={onEdit}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Nombre del Negocio</label>
          <input
            className={inputClass}
            type="text"
            value={form.name ?? ''}
            disabled={!editing}
            onChange={(e) => updateField('name', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={labelClass}>WhatsApp de Pedidos</label>
          <input
            className={form.whatsapp ? inputClass : inputMissingClass}
            type="tel"
            value={form.whatsapp ?? ''}
            placeholder="5491112345678"
            disabled={!editing}
            onChange={(e) => updateField('whatsapp', e.target.value)}
          />
          <p className="text-xs text-muted">
            Sin +54 fijo. Ejemplo: <span className="font-mono">5491112345678</span>
          </p>
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className={labelClass}>Descripción Corta</label>
          <textarea
            className={`${form.description ? inputClass : inputMissingClass} min-h-[70px] resize-none`}
            rows={2}
            value={form.description ?? ''}
            disabled={!editing}
            onChange={(e) => updateField('description', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className={labelClass}>Dirección del Local</label>
          <div className="relative">
            <input
              className={`${form.address ? inputClass : inputMissingClass} pr-12`}
              type="text"
              value={form.address ?? ''}
              placeholder="Ej: Av. Corrientes 1234, CABA"
              disabled={!editing}
              onChange={(e) => updateField('address', e.target.value)}
            />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.address ?? '')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ver dirección en Google Maps"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined">location_on</span>
            </a>
          </div>
        </div>
      </div>
      {editing && <SectionActions onCancel={onCancel} onConfirm={onConfirm} saving={saving} />}
    </section>
  );
}

import {
  BANK_FIELDS,
  SectionActions,
  SectionHeader,
  inputClass,
  inputMissingClass,
  labelClass,
  type SectionProps,
} from './section-ui';

export function BankingDetails({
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
  const bankFilled = BANK_FIELDS.filter((k) => form[k]);
  const bankPartial = bankFilled.length > 0 && bankFilled.length < BANK_FIELDS.length;
  return (
    <section id={id} className="bg-white rounded-xl border border-black/5 shadow-sm p-6 scroll-mt-24">
      <SectionHeader
        icon="account_balance"
        title="Datos Bancarios"
        sectionKey={sectionKey}
        editingSection={editingSection}
        onEdit={onEdit}
      />
      <p className="text-sm text-gray-500 mt-2 mb-5 flex items-start gap-1">
        <span className="material-symbols-outlined text-base">info</span>
        Estos datos se mostrarán al cliente cuando elija &quot;Transferencia&quot; como método de pago.
      </p>
      {editing && bankPartial && (
        <p className="text-xs text-red-600 mb-5 flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">error</span>
          Completá los 4 datos bancarios o dejalos todos vacíos.
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Entidad / Banco</label>
          <input
            className={form.bank ? inputClass : inputMissingClass}
            type="text"
            value={form.bank ?? ''}
            placeholder="Ej: Banco Nación"
            disabled={!editing}
            onChange={(e) => updateField('bank', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={labelClass}>CBU</label>
          <input
            className={form.cbu ? inputClass : inputMissingClass}
            type="text"
            value={form.cbu ?? ''}
            placeholder="22 dígitos"
            disabled={!editing}
            onChange={(e) => updateField('cbu', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Alias</label>
          <input
            className={form.alias ? inputClass : inputMissingClass}
            type="text"
            value={form.alias ?? ''}
            placeholder="Ej: mi.negocio.pago"
            disabled={!editing}
            onChange={(e) => updateField('alias', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Titular</label>
          <input
            className={form.accountHolder ? inputClass : inputMissingClass}
            type="text"
            value={form.accountHolder ?? ''}
            placeholder="Nombre completo del titular"
            disabled={!editing}
            onChange={(e) => updateField('accountHolder', e.target.value)}
          />
        </div>
      </div>
      {editing && <SectionActions onCancel={onCancel} onConfirm={onConfirm} saving={saving} />}
    </section>
  );
}

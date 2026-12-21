import type { UpdateTenantDto } from '@/lib/api/tenants';

const inputBase =
  'w-full px-4 py-3 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-foreground disabled:opacity-60 disabled:cursor-not-allowed';
export const inputClass = `${inputBase} border-black/15`;
export const inputMissingClass = `${inputBase} border-amber-400`;

export const labelClass = 'text-sm font-semibold text-muted';

export const BANK_FIELDS = ['cbu', 'alias', 'accountHolder', 'bank'] as const;

export type SectionKey = 'general' | 'appearance' | 'banking' | 'delivery';

type UpdateField = <K extends keyof UpdateTenantDto>(key: K, value: UpdateTenantDto[K]) => void;

export type SectionProps = {
  id: string;
  form: Partial<UpdateTenantDto>;
  updateField: UpdateField;
  editing: boolean;
  sectionKey: SectionKey;
  editingSection: SectionKey | null;
  onEdit: () => void;
  onCancel: () => void;
  onConfirm: () => void;
  saving: boolean;
};

export function SectionHeader({
  icon,
  title,
  sectionKey,
  editingSection,
  onEdit,
}: {
  icon: string;
  title: string;
  sectionKey: SectionKey;
  editingSection: SectionKey | null;
  onEdit: () => void;
}) {
  const isEditing = editingSection === sectionKey;
  return (
    <div className="flex items-center justify-between mb-5 border-b border-black/10 pb-4">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">{icon}</span>
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
      </div>
      {!isEditing && (
        <button
          type="button"
          onClick={onEdit}
          className="text-sm font-semibold text-muted hover:text-primary flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-lg">edit</span>
          Editar
        </button>
      )}
    </div>
  );
}

export function SectionActions({
  onCancel,
  onConfirm,
  saving,
}: {
  onCancel: () => void;
  onConfirm: () => void;
  saving: boolean;
}) {
  return (
    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-black/5">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="px-5 py-2 rounded-lg border border-black/15 text-muted font-semibold hover:bg-black/5 transition-all disabled:opacity-40"
      >
        Cancelar
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={saving}
        className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm transition-all disabled:opacity-40"
      >
        {saving ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </div>
  );
}

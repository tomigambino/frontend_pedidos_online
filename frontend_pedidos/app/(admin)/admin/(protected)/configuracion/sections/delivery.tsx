import { Switch } from '@/components/ui/Switch';
import {
  SectionActions,
  SectionHeader,
  inputClass,
  labelClass,
  type SectionProps,
} from './section-ui';

const MAX_DELAY_MINUTES = 600;

function DelayInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className={labelClass}>{label}</span>
      <span className="flex items-center gap-2">
        <input
          className={inputClass}
          type="number"
          inputMode="numeric"
          min="0"
          max={MAX_DELAY_MINUTES}
          step="1"
          value={value === 0 ? '' : value}
          placeholder="0"
          disabled={disabled}
          onChange={(e) => {
            const minutes = Math.trunc(Number(e.target.value)) || 0;
            onChange(Math.min(MAX_DELAY_MINUTES, Math.max(0, minutes)));
          }}
        />
        <span className="text-sm text-muted">min</span>
      </span>
    </label>
  );
}

export function Delivery({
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
  const enabled = form.deliveryCostEnabled ?? false;
  return (
    <section id={id} className="bg-white rounded-xl border border-black/5 shadow-sm p-6 scroll-mt-24">
      <SectionHeader
        icon="delivery_dining"
        title="Entrega y demora"
        sectionKey={sectionKey}
        editingSection={editingSection}
        onEdit={onEdit}
      />
      <div className="flex flex-wrap items-center justify-between gap-6 p-4 rounded-xl bg-black/5">
        <div className="flex items-center gap-4">
          <Switch
            checked={enabled}
            disabled={!editing}
            onChange={(checked) => updateField('deliveryCostEnabled', checked)}
            label="Habilitar costo fijo de Delivery"
          />
          <span className="font-semibold text-foreground">Habilitar costo fijo de Delivery</span>
        </div>
        {enabled && (
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <label className={labelClass + ' whitespace-nowrap'}>Costo de Envío</label>
            <input
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              value={form.deliveryCost === null || form.deliveryCost === undefined ? '' : form.deliveryCost}
              placeholder="$ 0.00"
              disabled={!editing}
              onChange={(e) =>
                updateField('deliveryCost', e.target.value === '' ? null : Number(e.target.value))
              }
            />
          </div>
        )}
      </div>
      <div className="p-4 rounded-xl bg-black/5 mt-4">
        <p className="font-semibold text-foreground">Demora estimada</p>
        <p className="text-xs text-muted mb-4">
          La ven tus clientes antes de pedir. También define el último pedido del turno: si cerrás
          23:30 y la demora es de 45 minutos, se puede pedir hasta las 22:45.
        </p>
        <div className="grid grid-cols-2 gap-4 max-w-md">
          <DelayInput
            label="Retiro en local"
            value={form.pickupDelayMinutes ?? 0}
            disabled={!editing}
            onChange={(value) => updateField('pickupDelayMinutes', value)}
          />
          <DelayInput
            label="Envío a domicilio"
            value={form.deliveryDelayMinutes ?? 0}
            disabled={!editing}
            onChange={(value) => updateField('deliveryDelayMinutes', value)}
          />
        </div>
      </div>
      {editing && <SectionActions onCancel={onCancel} onConfirm={onConfirm} saving={saving} />}
    </section>
  );
}

'use client';

import { Switch } from '@/components/ui/Switch';
import { useNow } from '@/hooks/useNow';
import { getShopStatus, type ShopStatus, type ShopStatusInput } from '@/lib/utils/shop-status';

const TITLE_CLASS: Record<ShopStatus['kind'], string> = {
  receiving: 'text-status-open',
  'off-hours': 'text-amber-800',
  closed: 'text-status-closed',
};

/** Si el local recibe pedidos ahora, con el interruptor para cortarlos. */
export function ShopStatusCard({
  tenant,
  onToggle,
  disabled,
}: {
  tenant: ShopStatusInput;
  onToggle: (isOpen: boolean) => void;
  disabled?: boolean;
}) {
  const now = useNow();
  const status = now ? getShopStatus(tenant, now) : null;

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-black/5 bg-white px-4 py-3 shadow-sm md:px-5">
      <div className="min-h-11 min-w-0" role="status">
        <p className={`font-bold ${status ? TITLE_CLASS[status.kind] : 'text-muted'}`}>
          {status?.title ?? 'Estado del local'}
        </p>
        {status && <p className="text-sm text-muted">{status.detail}</p>}
      </div>
      <Switch
        checked={tenant.isOpen}
        onChange={onToggle}
        disabled={disabled}
        label="Recibir pedidos"
        tone="open"
      />
    </div>
  );
}

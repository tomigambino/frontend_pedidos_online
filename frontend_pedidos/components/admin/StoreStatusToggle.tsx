'use client';

import { useState } from 'react';
import { ShopStatusCard } from '@/components/admin/ShopStatusCard';
import { Toast, useToast } from '@/components/admin/Toast';
import { updateTenant } from '@/lib/api/tenants';
import type { ShopStatusInput } from '@/lib/utils/shop-status';

export function StoreStatusToggle({
  tenant,
  tenantSlug,
}: {
  tenant: ShopStatusInput;
  tenantSlug: string;
}) {
  const { toast, show } = useToast();
  const [isOpen, setIsOpen] = useState(tenant.isOpen);
  const [saving, setSaving] = useState(false);

  async function handleToggle(next: boolean) {
    setSaving(true);
    setIsOpen(next);
    try {
      await updateTenant(tenantSlug, { isOpen: next });
    } catch {
      setIsOpen(!next);
      show('No se pudo cambiar el estado del local', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ShopStatusCard tenant={{ ...tenant, isOpen }} onToggle={handleToggle} disabled={saving} />
      <Toast toast={toast} />
    </>
  );
}

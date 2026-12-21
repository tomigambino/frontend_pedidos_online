import type { TenantConfigResponseDto } from '@/lib/api/tenants';
import { describeDelays } from '@/lib/utils/delay';

export function DelayNotice({ tenant }: { tenant: TenantConfigResponseDto }) {
  const delays = tenant.isOpen ? describeDelays(tenant) : null;
  if (!delays) return null;

  return (
    <p className="mx-4 mt-4 flex items-center gap-2 rounded-xl bg-white border border-gray-100 px-4 py-3 text-sm text-[var(--color-muted)]">
      <span className="material-symbols-outlined text-[var(--color-primary)]" aria-hidden="true">
        schedule
      </span>
      <span>
        Demora aproximada:{' '}
        <span className="font-bold text-[var(--color-foreground)]">{delays}</span>
      </span>
    </p>
  );
}

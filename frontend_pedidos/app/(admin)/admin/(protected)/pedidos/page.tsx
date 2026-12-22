import { PedidosPageClient } from '@/components/admin/PedidosPageClient';
import { requireAdminSession } from '@/lib/admin-session';
import { getOrderCounts, getOrdersFiltered, ORDERS_PAGE_SIZE } from '@/lib/api/orders';
import { getTenantAvailability } from '@/lib/api/tenants';

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { nuevo } = await searchParams;
  const { session, cookie } = await requireAdminSession();

  const [orders, counts, tenant] = await Promise.all([
    getOrdersFiltered(
      session.tenantSlug,
      { jornada: 'actual', limit: ORDERS_PAGE_SIZE },
      cookie,
    ),
    getOrderCounts(session.tenantSlug, { jornada: 'actual' }, cookie),
    getTenantAvailability(session.tenantSlug),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-8">
      <PedidosPageClient
        initialOrders={orders}
        initialCounts={counts}
        tenantSlug={session.tenantSlug}
        tenant={tenant}
        autoCreate={nuevo === '1'}
      />
    </div>
  );
}

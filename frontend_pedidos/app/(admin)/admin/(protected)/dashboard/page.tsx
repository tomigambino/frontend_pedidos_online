import Link from 'next/link';
import { RecentOrdersTable } from '@/components/admin/RecentOrdersTable';
import { RefreshOnNewOrders } from '@/components/admin/RefreshOnNewOrders';
import { StoreStatusToggle } from '@/components/admin/StoreStatusToggle';
import { requireAdminSession } from '@/lib/admin-session';
import {
  getOrdersAdmin,
  getOrdersFiltered,
  getStats,
  type StatsResponseDto,
} from '@/lib/api/orders';
import { getTenantAvailability } from '@/lib/api/tenants';
import { formatPrice } from '@/lib/utils/format';

const LATEST_ORDERS = 20;

export default async function DashboardPage() {
  const { session, cookie } = await requireAdminSession();

  const [stats, availability, allOrders, todayOrders] = await Promise.all([
    getStats(session.tenantSlug, cookie),
    getTenantAvailability(session.tenantSlug),
    getOrdersAdmin(session.tenantSlug, { limit: LATEST_ORDERS }, cookie),
    getOrdersFiltered(session.tenantSlug, { jornada: 'actual', limit: LATEST_ORDERS }, cookie),
  ]);

  const activeOrders = allOrders.data
    .filter((o) => !['ENTREGADO', 'CANCELADO', 'NO_RETIRADO'].includes(o.status))
    .slice(0, 5);
  // El día es el de la jornada del local, que resuelve el backend.
  const todayIds = todayOrders.data.map((o) => o.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-8">
      <RefreshOnNewOrders />
      <section className="mb-4 flex flex-col items-start justify-between gap-4 md:mb-8 md:flex-row md:items-center md:gap-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Resumen de hoy</h2>
          <p className="text-muted">Seguí tus pedidos en tiempo real.</p>
        </div>
        <div className="w-full md:w-auto md:min-w-80">
          <StoreStatusToggle tenant={availability} tenantSlug={session.tenantSlug} />
        </div>
      </section>

      <MetricsGrid stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentOrdersTable
            orders={activeOrders}
            todayIds={todayIds}
            tenantSlug={session.tenantSlug}
          />
        </div>
        <QuickActions />
      </div>
    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      href: '/admin/pedidos?nuevo=1',
      icon: 'add_shopping_cart',
      label: 'Crear un pedido',
      desc: 'Registrá un pedido manualmente',
      color: 'bg-primary/10 text-primary',
    },
    {
      href: '/admin/menu',
      icon: 'add',
      label: 'Agregar producto',
      desc: 'Sumá una opción al menú',
      color: 'bg-primary/10 text-primary',
    },
    {
      href: '/admin/configuracion',
      icon: 'storefront',
      label: 'Editar mi negocio',
      desc: 'Actualizá tus datos y horarios',
      color: 'bg-secondary/10 text-secondary',
    },
  ];
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-xl font-bold text-foreground mb-5">Acciones Rápidas</h3>
      <div className="flex flex-col gap-3">
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="flex items-center gap-4 p-3 rounded-lg hover:bg-black/[0.02] transition-colors"
          >
            <div className={`${a.color} p-3 rounded-xl shrink-0`}>
              <span className="material-symbols-outlined text-xl">{a.icon}</span>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground">{a.label}</p>
              <p className="text-sm text-muted">{a.desc}</p>
            </div>
            <span className="material-symbols-outlined text-muted">arrow_forward</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function MetricsGrid({ stats }: { stats: StatsResponseDto }) {
  const metrics = [
    { label: 'Pedidos', value: String(stats.ordersToday), icon: 'shopping_basket' },
    { label: 'Facturación', value: formatPrice(stats.revenueToday), icon: 'payments' },
    {
      label: 'Pendientes',
      value: String(stats.pendingOrders),
      icon: 'hourglass_empty',
      note: stats.pendingOrders > 0 ? 'Requiere atención' : undefined,
    },
  ];

  return (
    <section className="mb-6 grid grid-cols-[1fr_1.6fr_1fr] gap-2 md:mb-10 md:grid-cols-3 md:gap-6">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm md:p-6"
        >
          <h3 className="flex items-center gap-2 text-xs font-semibold text-muted md:mb-2 md:text-sm">
            {metric.label}
            <span
              className="material-symbols-outlined hidden! text-sm text-primary md:inline!"
              aria-hidden="true"
            >
              {metric.icon}
            </span>
          </h3>
          <p className="break-words text-xl font-extrabold text-foreground md:text-4xl">
            {metric.value}
          </p>
          {metric.note && (
            <p className="mt-1 text-xs font-semibold text-amber-800 md:text-sm">{metric.note}</p>
          )}
        </div>
      ))}
    </section>
  );
}

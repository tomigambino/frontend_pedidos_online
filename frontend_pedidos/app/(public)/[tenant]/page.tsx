import Image from 'next/image';
import { orNotFound } from '@/lib/api/or-not-found';
import { getTenantAvailability } from '@/lib/api/tenants';
import { getCategories } from '@/lib/api/categories';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getShortestDelay } from '@/lib/utils/delay';
import {
  formatSlot,
  getEffectiveDaySchedule,
  getTargetShift,
  getZonedDateKey,
} from '@/lib/utils/schedule';
import { ActiveOrderBanner } from '@/components/public/ActiveOrderBanner';

const CATEGORY_ICONS: Record<string, string> = {
  Bebidas: 'local_drink',
  Hamburguesas: 'lunch_dining',
  Pizzas: 'local_pizza',
  Postres: 'cake',
  Ensaladas: 'spa',
};

export default async function MenuPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;

  const [tenant, categories] = await orNotFound(
    Promise.all([
      getTenantAvailability(slug),
      getCategories(slug),
    ]),
  );

  const target = getTargetShift(
    tenant.schedule.regular,
    tenant.schedule.exceptions,
    getShortestDelay(tenant),
  );
  const fallbackLabel = getEffectiveDaySchedule(
    tenant.schedule.regular,
    tenant.schedule.exceptions,
    getZonedDateKey(),
  ).slots.map(formatSlot).join(', ');
  const scheduleLabel = target ? formatSlot(target) : fallbackLabel || null;

  return (
    <>
      <ActiveOrderBanner slug={slug} />
      <main className={`min-h-screen w-full pb-8 ${tenant.secondaryColor ? 'bg-[var(--color-secondary)]/10' : 'bg-gray-50'}`}>
        <div className="relative h-44 w-full overflow-hidden md:h-72">
          {tenant.banner ? (
            <Image
              src={tenant.banner}
              alt=""
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)]" />
          )}
        </div>

        <section className="relative mx-auto -mt-12 flex w-full max-w-xl flex-col items-center px-4 text-center">
          <div className="flex size-24 items-center justify-center rounded-3xl bg-white p-3 shadow-md">
            {tenant.logo ? (
              <Image
                src={tenant.logo}
                alt=""
                width={96}
                height={96}
                className="h-full w-full object-contain"
              />
            ) : (
              <span
                className="material-symbols-outlined text-5xl text-[var(--color-primary)]"
                style={{ fontVariationSettings: '"FILL" 1' }}
                aria-hidden="true"
              >
                store
              </span>
            )}
          </div>
          <h1 className="mt-3 max-w-full text-3xl font-bold leading-tight break-words text-[var(--color-foreground)]">
            {tenant.name}
          </h1>
          {tenant.description && (
            <p className="mt-1 text-base text-[var(--color-muted)]">{tenant.description}</p>
          )}
          <div className="mt-3">
            <StatusBadge isOpen={tenant.isOpen} scheduleLabel={scheduleLabel} />
          </div>
          <a
            href={`/${slug}/menu`}
            className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] text-lg font-bold text-[var(--color-primary-foreground)] shadow-lg transition-transform active:scale-[0.98]"
          >
            Ver menú
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </a>
          <a
            href={`/${slug}/info`}
            className="mt-1 flex min-h-11 items-center text-sm font-medium text-[var(--color-muted)] underline underline-offset-4 transition-colors hover:text-[var(--color-foreground)]"
          >
            Ver info del negocio
          </a>
        </section>

        {categories.length > 0 && (
          <section className="mx-auto mt-3 w-full max-w-xl px-4" id="menu">
            <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              {categories.map((category) => (
                <li key={category.id}>
                  <a
                    href={`/${slug}/menu#section-${category.id}`}
                    className="flex min-h-14 items-center gap-3 px-4 py-2 transition-colors hover:bg-gray-50 active:bg-gray-100"
                  >
                    <span
                      className="material-symbols-outlined shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    >
                      {CATEGORY_ICONS[category.name] ?? 'restaurant_menu'}
                    </span>
                    <span className="min-w-0 flex-1 text-base font-semibold break-words text-[var(--color-foreground)]">
                      {category.name}
                    </span>
                    <span className="shrink-0 text-sm text-[var(--color-muted)]">
                      {category.productCount}{' '}
                      {category.productCount === 1 ? 'opción' : 'opciones'}
                    </span>
                    <span
                      className="material-symbols-outlined shrink-0 text-[var(--color-muted)]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}

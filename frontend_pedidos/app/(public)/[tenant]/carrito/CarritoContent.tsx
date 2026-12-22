'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ClosedNotice } from '@/components/public/ClosedNotice';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicBottomNav } from '@/components/public/PublicBottomNav';
import { QuantityStepper } from '@/components/public/QuantityStepper';
import { useCart } from '@/lib/context/CartContext';
import { type TenantConfigResponseDto } from '@/lib/api/tenants';
import { formatPrice } from '@/lib/utils/format';
import { isValidImageUrl } from '@/lib/utils/image';

export function CarritoContent({
  slug,
  tenant,
}: {
  slug: string;
  tenant: TenantConfigResponseDto;
}) {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCart();
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = tenant.deliveryCostEnabled ? Number(tenant.deliveryCost ?? 0) : 0;
  const total = tenant.deliveryCostEnabled ? subtotal + delivery : subtotal;

  if (items.length === 0) {
    return (
      <div className={`relative flex min-h-screen w-full flex-col ${tenant.secondaryColor ? 'bg-[var(--color-secondary)]/10' : 'bg-gray-50'}`}>
        <PublicHeader title={tenant.name} backHref={`/${slug}/menu`} backLabel="Volver al menú" />

        <ClosedNotice tenant={tenant} />

        <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4">
          <span className="material-symbols-outlined text-6xl text-[var(--color-muted)]">
            shopping_cart
          </span>
          <p className="text-[var(--color-muted)] text-lg font-medium">
            Tu carrito está vacío
          </p>
          <a
            href={`/${slug}/menu`}
            className="inline-flex items-center justify-center rounded-lg h-11 px-6 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-sm font-bold transition-transform active:scale-95"
          >
            Ver menú
          </a>
        </main>

        <PublicBottomNav slug={slug} active="carrito" />
      </div>
    );
  }

  return (
    <>
      <div className={`relative flex min-h-screen w-full flex-col ${tenant.secondaryColor ? 'bg-[var(--color-secondary)]/10' : 'bg-gray-50'}`}>
        <PublicHeader title={tenant.name} backHref={`/${slug}/menu`} backLabel="Volver al menú" />

        <ClosedNotice tenant={tenant} />

        <main className="flex-1 px-4 py-6 pb-32">
          <h1 className="text-[var(--color-foreground)] text-[24px] font-bold leading-tight tracking-[-0.015em] mb-6">
            Tu Carrito
          </h1>

          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="bg-white rounded-xl p-4 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] flex gap-3 items-start border border-gray-50"
              >
                {isValidImageUrl(item.imageUrl) && (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[var(--color-foreground)] text-base font-bold leading-tight break-words">
                        {item.name}
                      </h3>
                      <p className="text-sm text-[var(--color-muted)] mt-1">
                        {formatPrice(item.price)} c/u
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Eliminar ${item.name} del carrito`}
                      className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">delete</span>
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-lg font-bold text-[var(--color-foreground)]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    <QuantityStepper
                      name={item.name}
                      quantity={item.quantity}
                      onChange={(quantity) => updateQuantity(item.productId, quantity)}
                      onRemove={() => removeItem(item.productId)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-white rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-gray-50">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[var(--color-muted)]">
                <span className="text-base">Subtotal</span>
                <span className="text-base font-bold text-[var(--color-foreground)]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {tenant.deliveryCostEnabled && (
                <div className="flex justify-between items-center text-[var(--color-muted)]">
                  <span className="text-base">Costo de envío</span>
                  <span className="text-base font-bold text-[var(--color-foreground)]">
                    {formatPrice(delivery)}
                  </span>
                </div>
              )}
              <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                <span className="text-lg font-bold text-[var(--color-foreground)]">
                  Total General
                </span>
                <span className="text-[24px] font-extrabold text-[var(--color-primary)]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
            <button
              onClick={() => router.push(`/${slug}/checkout`)}
              disabled={!tenant.isOpen}
              className="w-full mt-8 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-base font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {tenant.isOpen ? 'Continuar' : 'Local cerrado'}
            </button>
          </div>
        </main>

        <PublicBottomNav slug={slug} active="carrito" />
      </div>
    </>
  );
}

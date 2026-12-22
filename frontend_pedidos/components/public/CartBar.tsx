'use client';
import { useCart } from '@/lib/context/CartContext';
import { formatPrice } from '@/lib/utils/format';

/** Acceso al carrito desde el menú: cantidad y total de los productos, sin el envío. */
export function CartBar({ slug }: { slug: string }) {
  const { items } = useCart();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (count === 0) return null;

  return (
    <div className="mx-auto w-full max-w-xl px-4 pb-3">
      <a
        href={`/${slug}/carrito`}
        className="flex min-h-13 items-center justify-between gap-3 rounded-xl bg-[var(--color-primary)] px-4 text-[var(--color-primary-foreground)] shadow-lg transition-transform active:scale-[0.98]"
      >
        <span className="flex flex-col leading-tight">
          <span className="text-base font-bold">Ver carrito</span>
          <span className="text-xs">
            {count} {count === 1 ? 'producto' : 'productos'}
          </span>
        </span>
        <span className="text-lg font-bold">{formatPrice(subtotal)}</span>
      </a>
    </div>
  );
}

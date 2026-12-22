'use client';

import { QuantityStepper } from '@/components/public/QuantityStepper';
import { useCart } from '@/lib/context/CartContext';

interface AddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isOpen: boolean;
}

export function AddToCartButton({ productId, name, price, imageUrl, isOpen }: AddToCartButtonProps) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const qty = items.find((i) => i.productId === productId)?.quantity ?? 0;

  if (qty === 0) {
    return (
      <button
        onClick={() => addItem({ productId, name, price, imageUrl })}
        disabled={!isOpen}
        className="flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg px-4 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-sm font-bold leading-normal transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        <span>{isOpen ? '+ Agregar' : 'Local cerrado'}</span>
      </button>
    );
  }

  return (
    <QuantityStepper
      name={name}
      quantity={qty}
      onChange={(quantity) => updateQuantity(productId, quantity)}
      onRemove={() => removeItem(productId)}
      canIncrease={isOpen}
    />
  );
}
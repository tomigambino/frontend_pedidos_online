'use client';

import { useParams } from 'next/navigation';
import { NotFoundMessage } from '@/components/ui/NotFoundMessage';

export default function OrderNotFound() {
  // `not-found` no recibe `params`: el local se lee de la dirección.
  const { tenant: slug } = useParams<{ tenant: string }>();

  return (
    <NotFoundMessage
      icon="receipt_long"
      title="No encontramos este pedido"
      description="Puede que el enlace esté incompleto. Copialo de nuevo o consultale al local."
    >
      <a
        href={`/${slug}`}
        className="mt-6 flex h-12 items-center justify-center rounded-xl bg-[var(--color-primary)] px-6 font-bold text-[var(--color-primary-foreground)]"
      >
        Ir al inicio del local
      </a>
    </NotFoundMessage>
  );
}

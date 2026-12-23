import Image from 'next/image';
import { orNotFound } from '@/lib/api/or-not-found';
import { getTenantAvailability } from '@/lib/api/tenants';
import { getCategories } from '@/lib/api/categories';
import { getProducts } from '@/lib/api/products';
import { InfoNegocioModal } from '@/components/public/InfoNegocioModal';
import { CategoryNav } from '@/components/public/CategoryNav';
import { AddToCartButton } from '@/components/public/AddToCartButton';
import { DelayNotice } from '@/components/public/DelayNotice';
import { ClosedNotice } from '@/components/public/ClosedNotice';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicBottomNav } from '@/components/public/PublicBottomNav';
import { formatPrice } from '@/lib/utils/format';
import { isValidImageUrl } from '@/lib/utils/image';

function ProductCard({
  product,
  isOpen,
}: {
  product: { id: string; name: string; description: string; price: number; imageUrl: string | null };
  isOpen: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-sm border border-gray-100">
      <div className="flex flex-1 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-[var(--color-foreground)] text-base font-bold leading-tight break-words">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-[var(--color-muted)] text-sm leading-snug">
              {product.description}
            </p>
          )}
        </div>
        {isValidImageUrl(product.imageUrl) && (
          <Image
            src={product.imageUrl}
            alt={product.name}
            width={96}
            height={96}
            className="size-24 shrink-0 rounded-lg object-cover"
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[var(--color-primary)] text-lg font-bold">
          {formatPrice(product.price)}
        </p>
        <AddToCartButton
          productId={product.id}
          name={product.name}
          price={product.price}
          imageUrl={product.imageUrl}
          isOpen={isOpen}
        />
      </div>
    </div>
  );
}

export default async function MenuDigitalPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;

  const [tenant, allCategories, allProducts] = await orNotFound(
    Promise.all([
      getTenantAvailability(slug),
      getCategories(slug),
      getProducts(slug),
    ]),
  );

  const productsByCategory = new Map<string, typeof allProducts>();
  for (const product of allProducts) {
    const existing = productsByCategory.get(product.categoryId) ?? [];
    existing.push(product);
    productsByCategory.set(product.categoryId, existing);
  }

  return (
    <>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <div className={`relative flex min-h-screen w-full flex-col ${tenant.secondaryColor ? 'bg-[var(--color-secondary)]/10' : 'bg-gray-50'}`}>
        <PublicHeader
          title={tenant.name}
          backHref={`/${slug}`}
          backLabel="Volver al inicio"
          action={
            <InfoNegocioModal
              tenant={tenant}
              trigger={
                <span
                  className="material-symbols-outlined text-[var(--color-foreground)]"
                  role="img"
                  aria-label="Ver información del negocio"
                >
                  info
                </span>
              }
            />
          }
        >
          <CategoryNav categories={allCategories} />
        </PublicHeader>

        <main className="mx-auto w-full max-w-5xl flex-1 pb-44">
          <ClosedNotice tenant={tenant} />
          <DelayNotice tenant={tenant} />
          {allCategories.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-[var(--color-muted)] italic">
              No hay productos disponibles por ahora.
            </div>
          ) : (
            allCategories.map((category) => {
              const products = productsByCategory.get(category.id) ?? [];
              return (
                <section
                  key={category.id}
                  id={`section-${category.id}`}
                  className="scroll-mt-32"
                >
                  <h2 className="text-[var(--color-foreground)] text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">
                    {category.name}
                  </h2>
                  {products.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 px-4 pb-4 md:grid-cols-2 md:gap-4">
                      {products.map((product) => (
                        <ProductCard key={product.id} product={product} isOpen={tenant.isOpen} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center py-8 text-[var(--color-muted)] italic px-4 pb-4">
                      No hay productos disponibles en este momento.
                    </div>
                  )}
                </section>
              );
            })
          )}
        </main>
      </div>

      <PublicBottomNav slug={slug} active="menu" />
    </>
  );
}

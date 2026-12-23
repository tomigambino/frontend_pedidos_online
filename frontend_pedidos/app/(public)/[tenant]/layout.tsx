import type { Metadata } from 'next';
import { orNotFound } from '@/lib/api/or-not-found';
import { getTenantAvailability } from '@/lib/api/tenants';
import { CartProvider } from '@/lib/context/CartContext';
import { getSharePreview } from '@/lib/utils/share-preview';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tenant: string }>;
}): Promise<Metadata> {
  const { tenant: slug } = await params;
  return getSharePreview(await orNotFound(getTenantAvailability(slug)));
}

export default async function PublicTenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await orNotFound(getTenantAvailability(slug));

  const themeStyle = {
    '--color-primary': tenant.primaryColor ?? undefined,
    '--color-secondary': tenant.secondaryColor ?? undefined,
  } as React.CSSProperties;

  return (
    <CartProvider slug={slug} key={slug}>
      <div style={themeStyle} data-tenant={slug}>
        {children}
      </div>
    </CartProvider>
  );
}

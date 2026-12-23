import { orNotFound } from '@/lib/api/or-not-found';
import { getTenantAvailability } from '@/lib/api/tenants';
import { CarritoContent } from './CarritoContent';

export default async function CarritoPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await orNotFound(getTenantAvailability(slug));
  return <CarritoContent slug={slug} tenant={tenant} />;
}

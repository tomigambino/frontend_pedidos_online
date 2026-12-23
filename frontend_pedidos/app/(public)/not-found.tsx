import { NotFoundMessage } from '@/components/ui/NotFoundMessage';

export default function TenantNotFound() {
  return (
    <>
      {/* Next no usa ningún `metadata` cuando el local no existe. */}
      <title>Pedilo</title>
      <NotFoundMessage
        icon="storefront"
        title="No encontramos este local"
        description="Revisá que el enlace esté bien escrito o pedíselo de nuevo al local."
      />
    </>
  );
}

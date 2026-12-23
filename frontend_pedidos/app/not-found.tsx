import { NotFoundMessage } from '@/components/ui/NotFoundMessage';

export default function NotFound() {
  return (
    <NotFoundMessage
      icon="search_off"
      title="No encontramos esta página"
      description="Revisá que el enlace esté bien escrito."
    />
  );
}

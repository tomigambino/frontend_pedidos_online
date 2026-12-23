import type { Metadata } from 'next';
import { isValidImageUrl } from './image';

const DEFAULT_DESCRIPTION = 'Mirá el menú y hacé tu pedido online.';
const LOGO_SIZE = 600;

/**
 * El logo en JPG, cuadrado y con fondo blanco. Los originales pueden ser WebP,
 * transparentes o pesados, y WhatsApp a veces no los muestra.
 */
function getShareLogo(logo: string): string {
  return logo.replace(
    '/image/upload/',
    `/image/upload/c_pad,w_${LOGO_SIZE},h_${LOGO_SIZE},b_white,f_jpg,q_auto/`,
  );
}

/** Lo que se ve al compartir el enlace de un local, por ejemplo por WhatsApp. */
export function getSharePreview(tenant: {
  name: string;
  description: string | null;
  logo: string | null;
}): Metadata {
  const title = tenant.name;
  const description = tenant.description?.trim() || DEFAULT_DESCRIPTION;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      title,
      description,
      images: isValidImageUrl(tenant.logo)
        ? [{ url: getShareLogo(tenant.logo), width: LOGO_SIZE, height: LOGO_SIZE, alt: title }]
        : [],
    },
  };
}

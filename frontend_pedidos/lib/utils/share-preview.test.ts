import { describe, expect, it } from 'vitest';
import { getSharePreview } from './share-preview';

const TENANT = {
  name: 'Don Pepe',
  description: 'Las mejores hamburguesas',
  logo: 'https://res.cloudinary.com/cuenta/image/upload/v1/pedilo/logo.webp',
};

describe('getSharePreview', () => {
  it('usa el nombre y la descripción del local', () => {
    const preview = getSharePreview(TENANT);
    expect(preview).toMatchObject({
      title: 'Don Pepe',
      description: 'Las mejores hamburguesas',
      openGraph: { title: 'Don Pepe', description: 'Las mejores hamburguesas' },
    });
  });

  it('pide el logo en JPG y cuadrado', () => {
    expect(getSharePreview(TENANT).openGraph?.images).toMatchObject([
      {
        url: 'https://res.cloudinary.com/cuenta/image/upload/c_pad,w_600,h_600,b_white,f_jpg,q_auto/v1/pedilo/logo.webp',
      },
    ]);
  });

  it('sin descripción ni logo, usa un texto general y ninguna imagen', () => {
    const preview = getSharePreview({ ...TENANT, description: ' ', logo: null });
    expect(preview.description).toBe('Mirá el menú y hacé tu pedido online.');
    expect(preview.openGraph?.images).toEqual([]);
  });
});

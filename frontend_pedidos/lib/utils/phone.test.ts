import { describe, expect, it } from 'vitest';
import { hasAreaCode, whatsappUrl } from './phone';

describe('hasAreaCode', () => {
  it.each([
    '11 2345 6789',
    '011 15 2345-6789',
    '+54 9 11 2345-6789',
    '5491123456789',
    '(0351) 15 234 5678',
    '2966 15 123456',
    '+598 99 123 456',
  ])('acepta %s', (phone) => {
    expect(hasAreaCode(phone)).toBe(true);
  });

  it.each(['2345 6789', '15 2345 6789', '4567890', '+54 2345 6789', ''])(
    'rechaza %s porque le falta el área',
    (phone) => {
      expect(hasAreaCode(phone)).toBe(false);
    },
  );
});

describe('whatsappUrl', () => {
  it.each(['3534183665', '5493534183665', '+54 9 353 418-3665', '0353 15 418 3665'])(
    'agrega el código de país a %s',
    (phone) => {
      expect(whatsappUrl(phone)).toBe('https://wa.me/5493534183665');
    },
  );

  it('codifica el mensaje', () => {
    expect(whatsappUrl('11 2345 6789', 'Pedido #100')).toBe(
      'https://wa.me/5491123456789?text=Pedido%20%23100',
    );
  });

  it.each([null, '', '4183665'])('devuelve null con %s', (phone) => {
    expect(whatsappUrl(phone)).toBeNull();
  });
});

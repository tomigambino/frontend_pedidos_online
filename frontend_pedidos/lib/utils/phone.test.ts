import { describe, expect, it } from 'vitest';
import { hasAreaCode } from './phone';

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

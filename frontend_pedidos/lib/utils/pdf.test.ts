import { describe, expect, it } from 'vitest';
import { buildImagePdf } from './pdf';

describe('buildImagePdf', () => {
  it('la tabla de referencias apunta al comienzo de cada objeto', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0x00, 0x80, 0xff, 0xd9]);
    // latin1: un carácter por byte, así las posiciones coinciden.
    const text = Buffer.from(buildImagePdf(jpeg, 10, 20)).toString('latin1');

    const xref = Number(text.match(/startxref\n(\d+)/)![1]);
    expect(text.slice(xref, xref + 4)).toBe('xref');

    const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
    expect(offsets).toHaveLength(5);
    offsets.forEach((offset, i) => {
      expect(text.slice(offset).startsWith(`${i + 1} 0 obj`)).toBe(true);
    });
  });
});

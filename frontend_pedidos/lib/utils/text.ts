/** Texto para comparar en las búsquedas: sin mayúsculas, acentos ni espacios de más. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Número en el formato de wa.me, o null si faltan dígitos (ej. sin área).
 * Copia de la regla del backend (src/modules/orders/utils/phone.util.ts), que
 * rechaza el pedido si no se cumple: un cambio va en los dos lados.
 */
function toWhatsappNumber(phone: string): string | null {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '').replace(/^00/, '');
  const isInternational = trimmed.startsWith('+') || trimmed.startsWith('00');

  if (isInternational && !digits.startsWith('54')) {
    return digits.length >= 8 ? digits : null;
  }

  // Ningún código de área argentino empieza con 54: ese prefijo es el país.
  let national = digits.replace(/^54/, '').replace(/^0/, '');
  if (national.length === 11 || national.length === 13) {
    national = national.replace(/^9/, '');
  }
  national = national.replace(/^0/, '');
  if (national.length === 12) {
    // área (11, 3 o 4 dígitos) + 15 + número
    national = national.replace(/^(11|[23]\d{2,3}?)15(?=\d{6,8}$)/, '$1');
  }

  if (/^(11|[23]\d)\d{8}$/.test(national)) return `549${national}`;
  // Sin "+", pero con largo de número extranjero que ya trae código de país.
  if (!digits.startsWith('54') && !digits.startsWith('0') && digits.length > 10) {
    return digits;
  }
  return null;
}

/** Enlace para escribir por WhatsApp, o null si el número no alcanza para armarlo. */
export function whatsappUrl(phone: string | null, text?: string): string | null {
  const number = phone ? toWhatsappNumber(phone) : null;
  if (!number) return null;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function hasAreaCode(phone: string): boolean {
  return toWhatsappNumber(phone) !== null;
}

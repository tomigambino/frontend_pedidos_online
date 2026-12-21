import type { DeliveryType } from '@/lib/api/orders';
import { hasAreaCode } from '@/lib/utils/phone';

export type CustomerErrors = { name?: string; phone?: string; address?: string };

/** Validación de los datos del cliente, igual en el checkout y en el panel. */
export function validateCustomer({
  name,
  phone,
  address,
  deliveryType,
}: {
  name: string;
  phone: string;
  address: string;
  deliveryType: DeliveryType;
}): CustomerErrors {
  const errors: CustomerErrors = {};

  if (!name.trim()) {
    errors.name = 'Ingresá el nombre';
  } else if (!/^[a-zA-ZÀ-ÿ\s']{2,}$/.test(name.trim())) {
    errors.name = 'El nombre solo puede tener letras, espacios y apóstrofes';
  }

  if (!phone.trim()) {
    errors.phone = 'Ingresá el teléfono';
  } else if (!/^[0-9+\-\s()]{6,20}$/.test(phone.trim())) {
    errors.phone = 'Usá entre 6 y 20 caracteres: números, espacios, +, - o paréntesis';
  } else if (!hasAreaCode(phone)) {
    errors.phone = 'Falta el código de área. Ejemplo: 11 2345 6789';
  }

  if (deliveryType === 'ENVIO_DOMICILIO') {
    if (!address.trim()) {
      errors.address = 'Ingresá la dirección de envío';
    } else if (!/^(?=.*[a-zA-Z])(?=.*\d)/.test(address.trim())) {
      errors.address = 'La dirección debe incluir letras y números';
    }
  }

  return errors;
}

import type { DeliveryType, OrderStatus, PaymentMethod } from '@/lib/api/orders';

export const TERMINAL_STATES: OrderStatus[] = ['ENTREGADO', 'CANCELADO', 'NO_RETIRADO'];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
  NO_RETIRADO: 'No retirado',
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDIENTE: 'bg-order-new text-amber-950',
  EN_PREPARACION: 'bg-order-preparing text-white',
  LISTO: 'bg-order-ready text-white',
  ENTREGADO: 'bg-slate-200 text-slate-700',
  CANCELADO: 'bg-red-100 text-red-800',
  NO_RETIRADO: 'bg-red-100 text-red-800',
};

export const DELIVERY_LABELS: Record<DeliveryType, string> = {
  ENVIO_DOMICILIO: 'Envío a domicilio',
  RETIRO_LOCAL: 'Retiro en local',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  EFECTIVO: 'Efectivo',
  TRANSFERENCIA: 'Transferencia',
  TARJETA_DEBITO: 'Tarjeta de débito',
};

import type { OrderStatus } from '@/lib/api/orders';

export type OrderActionVariant = 'primary' | 'success' | 'danger';

export interface OrderAction {
  label: string;
  next: OrderStatus;
  variant: OrderActionVariant;
  icon: string;
  /** Pregunta antes de una acción que no se puede deshacer. */
  confirm?: { title: string; message: string; label: string };
}

const CANCEL: OrderAction = {
  label: 'Cancelar',
  next: 'CANCELADO',
  variant: 'danger',
  icon: 'close',
  confirm: {
    title: 'Cancelar pedido',
    message: 'El pedido queda cancelado y no se puede volver atrás.',
    label: 'Cancelar pedido',
  },
};

export const ACTIONS: Record<OrderStatus, OrderAction[]> = {
  PENDIENTE: [
    CANCEL,
    { label: 'Confirmar', next: 'EN_PREPARACION', variant: 'primary', icon: 'play_arrow' },
  ],
  EN_PREPARACION: [
    CANCEL,
    { label: 'Listo', next: 'LISTO', variant: 'success', icon: 'done_all' },
  ],
  LISTO: [
    {
      label: 'No retirado',
      next: 'NO_RETIRADO',
      variant: 'danger',
      icon: 'block',
      confirm: {
        title: 'Marcar como no retirado',
        message: 'El pedido se cierra como no retirado y no se puede volver atrás.',
        label: 'No retirado',
      },
    },
    { label: 'Entregar', next: 'ENTREGADO', variant: 'success', icon: 'delivery_dining' },
  ],
  ENTREGADO: [],
  CANCELADO: [],
  NO_RETIRADO: [],
};

export const VARIANT_CLASSES: Record<OrderActionVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  success: 'bg-order-ready text-white hover:opacity-90',
  danger: 'bg-slate-200 text-slate-600 hover:bg-slate-300',
};

import { API_URL, apiClient } from './client';
import type { PaginatedResponse } from './pagination';

export type PaymentMethod = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA_DEBITO';
export type DeliveryType = 'RETIRO_LOCAL' | 'ENVIO_DOMICILIO';

export type OrderStatus =
  | 'PENDIENTE'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'ENTREGADO'
  | 'CANCELADO'
  | 'NO_RETIRADO';

export interface StatsResponseDto {
  ordersToday: number;
  revenueToday: number;
  pendingOrders: number;
}

export interface CreateOrderItemDto {
  productId: string;
  quantity: number;
}

export interface CreateCustomerDto {
  name: string;
  phone: string;
  address?: string;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
  customer: CreateCustomerDto;
  paymentMethod: PaymentMethod;
  deliveryType: DeliveryType;
  address?: string;
  notes?: string;
  deliveryNotes?: string;
  desiredDeliveryTime?: string;
  /** Con cuánto paga, solo en efectivo. */
  cashAmount?: number;
}

export interface OrderResponseDto {
  id: string;
  tenantId: string;
  status: OrderStatus;
  trackingUuid: string;
  orderNumber: number;
  origin: 'WEB' | 'PANEL';
  cancellationReason: string | null;
  subtotal: number;
  /** Recargos (positivos) y descuentos (negativos). */
  adjustments: { reason: string; amount: number }[];
  total: number;
  paymentMethod: PaymentMethod;
  paidAt: string | null;
  cashAmount: number | null;
  deliveryType: DeliveryType;
  notes: string | null;
  desiredDeliveryTime: string | null;
  /** Hora aproximada en que está listo; null si es programado o no se cargó demora. */
  estimatedReadyAt: string | null;
  customer: {
    id: string;
    name: string;
    phone: string;
    address: string | null;
  };
  delivery: DeliveryResponseDto | null;
  items: {
    id: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryResponseDto {
  address: string;
  notes: string | null;
  /** null: el costo del envío se arregla con el repartidor. */
  deliveryFee: number | null;
}

export interface WhatsappLinkResponseDto {
  url: string;
  message: string;
}

export function getOrderByTracking(slug: string, trackingUuid: string) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/${trackingUuid}/track`);
}

/** Canal en vivo del seguimiento, para EventSource. */
export function orderStreamUrl(slug: string, trackingUuid: string): string {
  return `${API_URL}/${slug}/orders/${trackingUuid}/status-stream`;
}

export function createOrder(slug: string, dto: CreateOrderDto) {
  return apiClient<OrderResponseDto>(`/${slug}/orders`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

/** Pedido cargado por el local (teléfono o mostrador). */
export function createPanelOrder(slug: string, dto: CreateOrderDto) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/admin`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function getStats(slug: string, cookie?: string) {
  return apiClient<StatsResponseDto>(`/${slug}/orders/admin/stats`, {
    headers: cookie ? { Cookie: cookie } : undefined,
    cache: 'no-store',
  });
}

export function getOrdersAdmin(
  slug: string,
  params: { page?: number; limit?: number } = {},
  cookie?: string,
) {
  const search = new URLSearchParams();
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.limit !== undefined) search.set('limit', String(params.limit));
  const qs = search.toString();
  return apiClient<PaginatedResponse<OrderResponseDto>>(
    `/${slug}/orders${qs ? `?${qs}` : ''}`,
    {
      headers: cookie ? { Cookie: cookie } : undefined,
      cache: 'no-store',
    },
  );
}

/** Pedidos por página en la lista del panel. */
export const ORDERS_PAGE_SIZE = 30;

export interface OrderFilters {
  status?: OrderStatus;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  /** Jornada en curso del local: la resuelve el backend según sus horarios. */
  jornada?: 'actual';
  page?: number;
  limit?: number;
}

function buildQuery(filters: OrderFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  });
  return params.toString();
}

export function getOrdersFiltered(
  slug: string,
  filters: OrderFilters,
  cookie?: string,
) {
  const qs = buildQuery(filters);
  return apiClient<PaginatedResponse<OrderResponseDto>>(
    `/${slug}/orders${qs ? `?${qs}` : ''}`,
    {
      headers: cookie ? { Cookie: cookie } : undefined,
      cache: 'no-store',
    },
  );
}

export function getOrderCounts(
  slug: string,
  filters: Omit<OrderFilters, 'status' | 'page' | 'limit'>,
  cookie?: string,
) {
  const qs = buildQuery(filters);
  return apiClient<Record<OrderStatus, number>>(
    `/${slug}/orders/admin/counts${qs ? `?${qs}` : ''}`,
    {
      headers: cookie ? { Cookie: cookie } : undefined,
      cache: 'no-store',
    },
  );
}

export function updateOrderStatus(
  slug: string,
  orderId: string,
  dto: { status: OrderStatus; cancellationReason?: string; estimatedMinutes?: number },
) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export function updateOrderPayment(slug: string, orderId: string, paid: boolean) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/${orderId}/payment`, {
    method: 'PATCH',
    body: JSON.stringify({ paid }),
  });
}

/** Suma o resta minutos a la hora estimada de un pedido en preparación. */
export function addEstimatedMinutes(slug: string, orderId: string, addMinutes: number) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/${orderId}/estimated-time`, {
    method: 'PATCH',
    body: JSON.stringify({ addMinutes }),
  });
}

export function getWhatsappLink(slug: string, orderId: string) {
  return apiClient<WhatsappLinkResponseDto>(`/${slug}/orders/${orderId}/whatsapp-link`);
}

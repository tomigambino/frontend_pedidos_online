'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PedidosFiltersBar } from '@/components/admin/PedidosFiltersBar';
import { PedidosGrid } from '@/components/admin/PedidosGrid';
import { CreateOrderModal } from '@/components/admin/CreateOrderModal';
import { Pagination } from '@/components/admin/Pagination';
import { OrderPrintDialog } from '@/components/admin/OrderPrintDialog';
import { Toast, useToast } from '@/components/admin/Toast';
import { NEW_ORDERS_EVENT } from '@/hooks/useNewOrderAlert';
import { usePedidosFilters } from '@/hooks/usePedidosFilters';
import {
  getOrderCounts,
  getOrdersFiltered,
  ORDERS_PAGE_SIZE,
  type OrderResponseDto,
  type OrderStatus,
} from '@/lib/api/orders';
import type { PaginatedResponse } from '@/lib/api/pagination';
import { getProducts, type ProductResponseDto } from '@/lib/api/products';
import {
  getCategories,
  type CategoryResponseDto,
} from '@/lib/api/categories';
import type { TenantConfigResponseDto } from '@/lib/api/tenants';

const POLL_INTERVAL_MS = 20000;

export function PedidosPageClient({
  initialOrders,
  initialCounts,
  tenantSlug,
  tenant,
  autoCreate = false,
}: {
  initialOrders: PaginatedResponse<OrderResponseDto>;
  initialCounts: Record<OrderStatus, number>;
  tenantSlug: string;
  tenant: TenantConfigResponseDto;
  autoCreate?: boolean;
}) {
  const filtersHook = usePedidosFilters();
  const { search, isToday, dateFrom, dateTo, status } = filtersHook;
  const [ordersPage, setOrdersPage] = useState(initialOrders);
  const [page, setPage] = useState(1);
  const lastRequest = useRef(0);
  const [counts, setCounts] = useState(initialCounts);
  const [createOpen, setCreateOpen] = useState(false);
  const [printOrder, setPrintOrder] = useState<OrderResponseDto | null>(null);
  const [products, setProducts] = useState<ProductResponseDto[]>([]);
  const [categories, setCategories] = useState<CategoryResponseDto[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const { toast, show } = useToast();

  // Otro filtro es otra lista: se vuelve a la primera página.
  const filterKey = JSON.stringify([
    search,
    status,
    isToday ? 'jornada' : [dateFrom, dateTo],
  ]);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const fetchData = useCallback(async () => {
    const request = ++lastRequest.current;
    const period = isToday ? { jornada: 'actual' as const } : { dateFrom, dateTo };
    try {
      const [ordersRes, countsRes] = await Promise.all([
        getOrdersFiltered(tenantSlug, {
          search,
          ...period,
          status,
          page,
          limit: ORDERS_PAGE_SIZE,
        }),
        getOrderCounts(tenantSlug, { search, ...period }),
      ]);
      // Una respuesta que llega tarde no pisa la página o el filtro actual.
      if (request !== lastRequest.current) return;
      setCounts(countsRes);
      if (ordersRes.data.length === 0 && page > 1) {
        setPage(Math.max(1, Math.min(page - 1, ordersRes.totalPages)));
        return;
      }
      setOrdersPage(ordersRes);
    } catch {
      // mantener datos actuales; el próximo poll reintenta
    }
  }, [tenantSlug, search, isToday, dateFrom, dateTo, status, page]);

  useEffect(() => {
    const timeout = setTimeout(fetchData, 0);
    return () => clearTimeout(timeout);
  }, [fetchData]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    }, POLL_INTERVAL_MS);

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener(NEW_ORDERS_EVENT, fetchData);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener(NEW_ORDERS_EVENT, fetchData);
    };
  }, [fetchData]);

  const openCreateOrder = useCallback(async () => {
    setCreateOpen(true);
    setProductsLoading(true);
    try {
      const [allProducts, allCategories] = await Promise.all([
        getProducts(tenantSlug),
        getCategories(tenantSlug),
      ]);
      setProducts(allProducts);
      setCategories(allCategories);
    } catch {
      show('No se pudieron cargar los productos', 'error');
    } finally {
      setProductsLoading(false);
    }
  }, [tenantSlug, show]);

  useEffect(() => {
    if (!autoCreate) return;
    const timeout = setTimeout(() => {
      void openCreateOrder();
    }, 0);
    return () => clearTimeout(timeout);
  }, [autoCreate, openCreateOrder]);

  function handlePageChange(next: number) {
    setPage(next);
    window.scrollTo({ top: 0 });
  }

  function handleCreated() {
    show('Pedido creado correctamente');
    fetchData();
  }

  const firstShown = (ordersPage.page - 1) * ordersPage.limit + 1;
  const lastShown = firstShown + ordersPage.data.length - 1;

  return (
    <>
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gestión de Pedidos</h2>
          <p className="text-muted">Control en tiempo real del flujo de cocina.</p>
        </div>
        <button
          type="button"
          onClick={openCreateOrder}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          Crear pedido
        </button>
      </section>

      <PedidosFiltersBar filtersHook={filtersHook} counts={counts} />
      <PedidosGrid
        initialOrders={ordersPage.data}
        tenant={tenant}
        tenantSlug={tenantSlug}
        onOrderUpdated={fetchData}
        onPrint={setPrintOrder}
      />
      {ordersPage.totalPages > 1 && (
        <div className="mt-8 text-center">
          <p className="text-sm text-muted">
            Mostrando {firstShown}–{lastShown} de {ordersPage.total} pedidos
          </p>
          <Pagination
            page={page}
            totalPages={ordersPage.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {createOpen && (
        <CreateOrderModal
          slug={tenantSlug}
          tenant={tenant}
          products={products}
          categories={categories}
          loading={productsLoading}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {printOrder && (
        <OrderPrintDialog
          order={printOrder}
          tenant={tenant}
          onClose={() => setPrintOrder(null)}
        />
      )}

      <Toast toast={toast} />
    </>
  );
}

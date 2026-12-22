'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdminSession } from '@/components/admin/AdminSessionProvider';
import {
  activateProduct,
  deleteProduct,
  getProductsAdmin,
  hideProduct,
  reorderProducts,
  type ProductResponseDto,
} from '@/lib/api/products';
import {
  activateCategory,
  deleteCategory,
  getCategoriesAdmin,
  hideCategory,
  reorderCategories,
  type CategoryResponseDto,
} from '@/lib/api/categories';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { CategoryFormModal } from '@/components/admin/CategoryFormModal';
import { Toast, useToast } from '@/components/admin/Toast';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { MoveControls } from '@/components/admin/MoveButtons';
import { moveItem } from '@/lib/utils/move-item';
import { normalizeText } from '@/lib/utils/text';
import { CategoriesSection, countLabel, EmptyState, ProductsSection } from './menu-sections';

type Tab = 'productos' | 'categorias';

export function MenuManager() {
  const { tenantSlug } = useAdminSession();
  const { toast, show } = useToast();

  const [tab, setTab] = useState<Tab>('productos');
  const [products, setProducts] = useState<ProductResponseDto[]>([]);
  const [categories, setCategories] = useState<CategoryResponseDto[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductResponseDto | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryResponseDto | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [savingOrder, setSavingOrder] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [confirmTarget, setConfirmTarget] = useState<{
    type: 'product' | 'category';
    id: string;
    name: string;
    productCount: number;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      if (tab === 'productos') {
        setProducts(await getProductsAdmin(tenantSlug));
      } else {
        setCategories(await getCategoriesAdmin(tenantSlug));
        setCategoriesLoaded(true);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [tenantSlug, tab]);

  useEffect(() => {
    const timeout = setTimeout(loadData, 0);
    return () => clearTimeout(timeout);
  }, [loadData]);

  useEffect(() => {
    let active = true;
    getCategoriesAdmin(tenantSlug)
      .then((data) => {
        if (!active) return;
        setCategories(data);
        setCategoriesLoaded(true);
      })
      .catch(() => {
        if (active) show('No se pudieron cargar las categorías', 'error');
      });
    return () => {
      active = false;
    };
  }, [tenantSlug, show]);

  async function handleToggleProduct(id: string, currentlyActive: boolean) {
    try {
      const updated = currentlyActive
        ? await hideProduct(tenantSlug, id)
        : await activateProduct(tenantSlug, id);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      show(currentlyActive ? 'Producto ocultado' : 'Producto activado');
    } catch {
      show('No se pudo actualizar el producto', 'error');
    }
  }

  async function handleToggleCategory(id: string, currentlyActive: boolean) {
    try {
      const updated = currentlyActive
        ? await hideCategory(tenantSlug, id)
        : await activateCategory(tenantSlug, id);
      // Esta respuesta no trae la cantidad de productos: se conserva la que había.
      const productCount = categories.find((c) => c.id === id)?.productCount ?? 0;
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...updated, productCount } : c)),
      );
      show(
        !currentlyActive
          ? 'Categoría visible en el menú'
          : productCount > 0
            ? `Categoría oculta, con ${countLabel(productCount, 'producto', 'productos')}`
            : 'Categoría oculta',
      );
    } catch {
      show('No se pudo actualizar la categoría', 'error');
    }
  }

  async function saveOrder(request: Promise<void>) {
    setSavingOrder(true);
    try {
      await request;
    } catch {
      show('No se pudo guardar el orden', 'error');
      await loadData();
    } finally {
      setSavingOrder(false);
    }
  }

  function handleMoveCategory(id: string, step: -1 | 1) {
    const next = moveItem(categories, id, step);
    setCategories(next);
    void saveOrder(reorderCategories(tenantSlug, next.map((c) => c.id)));
  }

  // El orden es dentro de cada categoría: el resto de los productos no se toca.
  function handleMoveProduct(id: string, step: -1 | 1) {
    const inCategory = moveItem(
      products.filter((p) => p.categoryId === categoryFilter),
      id,
      step,
    );
    setProducts([...products.filter((p) => p.categoryId !== categoryFilter), ...inCategory]);
    void saveOrder(reorderProducts(tenantSlug, inCategory.map((p) => p.id)));
  }

  async function handleDeleteProduct(product: ProductResponseDto) {
    setConfirmTarget({ type: 'product', id: product.id, name: product.name, productCount: 0 });
  }

  async function handleDeleteCategory(category: CategoryResponseDto) {
    setConfirmTarget({
      type: 'category',
      id: category.id,
      name: category.name,
      productCount: category.productCount,
    });
  }

  async function executeDelete() {
    if (!confirmTarget) return;
    try {
      if (confirmTarget.type === 'product') {
        await deleteProduct(tenantSlug, confirmTarget.id);
        show('Producto eliminado');
      } else {
        await deleteCategory(tenantSlug, confirmTarget.id);
        show('Categoría eliminada');
      }
      await loadData();
    } catch {
      show('No se pudo eliminar', 'error');
    } finally {
      setConfirmTarget(null);
    }
  }

  const switchTab = (next: Tab) => {
    if (next === tab) return;
    setTab(next);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product: ProductResponseDto) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryModalOpen(true);
  };

  const openEditCategory = (category: CategoryResponseDto) => {
    setEditingCategory(category);
    setCategoryModalOpen(true);
  };

  const isProducts = tab === 'productos';
  const normalizedSearch = normalizeText(searchTerm);
  const filteredProducts = products.filter(
    (p) =>
      normalizeText(p.name).includes(normalizedSearch) &&
      (categoryFilter === '' || p.categoryId === categoryFilter),
  );
  const filteredCategories = categories.filter((c) =>
    normalizeText(c.name).includes(normalizedSearch),
  );

  // Solo se ordena con la lista completa a la vista: con una búsqueda se
  // guardaría un orden a medias.
  const isFullList =
    normalizedSearch === '' && (tab === 'categorias' || categoryFilter !== '');
  const orderHint =
    isProducts && normalizedSearch === '' && categoryFilter === ''
      ? 'Elegí una categoría para cambiar el orden.'
      : null;
  const moveControls = (onMove: MoveControls['onMove']) =>
    isFullList ? { onMove, disabled: savingOrder } : null;

  const total = isProducts ? products.length : categories.length;
  const shown = isProducts ? filteredProducts.length : filteredCategories.length;
  const hidden = (isProducts ? products : categories).filter((item) => !item.isActive).length;
  const isFiltering = normalizedSearch !== '' || (isProducts && categoryFilter !== '');
  const totalLabel = isProducts
    ? countLabel(total, 'producto', 'productos')
    : countLabel(total, 'categoría', 'categorías');
  const hiddenLabel = isProducts
    ? countLabel(hidden, 'oculto', 'ocultos')
    : countLabel(hidden, 'oculta', 'ocultas');
  const summary = isFiltering
    ? countLabel(shown, 'resultado', 'resultados')
    : hidden > 0
      ? `${totalLabel} · ${hiddenLabel}`
      : totalLabel;

  function renderEmpty() {
    if (total > 0) {
      return (
        <EmptyState
          icon="search_off"
          title="No se encontraron resultados"
          message="Probá con otra búsqueda o filtro."
        />
      );
    }
    if (isProducts && categories.length > 0) {
      return (
        <EmptyState
          icon="restaurant"
          title="Todavía no tenés productos"
          message="Cargá el primero para que tus clientes puedan pedir."
          action={{ label: 'Crear producto', onClick: openCreate }}
        />
      );
    }
    return (
      <EmptyState
        icon="category"
        title={isProducts ? 'Todavía no tenés productos' : 'Todavía no tenés categorías'}
        message="Empezá por una categoría, como Pizzas o Bebidas. Después cargás sus productos."
        action={{
          label: 'Crear categoría',
          onClick: () => {
            switchTab('categorias');
            openCreateCategory();
          },
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Menú</h1>
        <button
          type="button"
          onClick={isProducts ? openCreate : openCreateCategory}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          {isProducts ? 'Nuevo producto' : 'Nueva categoría'}
        </button>
      </div>

      <div className="mb-3 flex rounded-xl border border-black/10 bg-black/5 p-1 md:w-fit">
        {(['productos', 'categorias'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            aria-pressed={tab === t}
            className={`h-10 flex-1 rounded-lg px-6 text-sm font-semibold transition-all ${
              tab === t ? 'bg-white shadow-sm text-primary' : 'text-muted hover:text-foreground'
            }`}
          >
            {t === 'productos' ? 'Productos' : 'Categorías'}
          </button>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-3">
        <div className="relative flex-grow">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={tab === 'productos' ? 'Buscar producto por nombre...' : 'Buscar categoría por nombre...'}
            className="w-full h-12 pl-10 pr-4 bg-white border border-black/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        {tab === 'productos' && (
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full md:w-auto h-12 pl-4 pr-10 appearance-none bg-white border border-black/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-shadow"
            >
              <option value="">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
              <span className="material-symbols-outlined text-xl">expand_more</span>
            </div>
          </div>
        )}
      </div>

      {!loading && !loadError && total > 0 && (
        <p className="mb-4 text-sm text-muted">
          {summary}
          {orderHint && <span className="block">{orderHint}</span>}
        </p>
      )}

      {loading ? (
        <div className="text-muted py-12 text-center">Cargando…</div>
      ) : loadError ? (
        <EmptyState
          icon="cloud_off"
          title="No se pudo cargar el menú"
          message="Puede ser un problema de conexión."
          action={{ label: 'Reintentar', onClick: () => void loadData() }}
        />
      ) : shown === 0 ? (
        renderEmpty()
      ) : isProducts ? (
        <ProductsSection
          products={filteredProducts}
          categories={categoriesLoaded ? categories : null}
          moveControls={moveControls(handleMoveProduct)}
          onToggle={handleToggleProduct}
          onDelete={handleDeleteProduct}
          onEdit={openEdit}
        />
      ) : (
        <CategoriesSection
          categories={filteredCategories}
          moveControls={moveControls(handleMoveCategory)}
          onToggle={handleToggleCategory}
          onDelete={handleDeleteCategory}
          onEdit={openEditCategory}
        />
      )}

      {modalOpen && (
        <ProductFormModal
          slug={tenantSlug}
          categories={categories}
          product={editingProduct ?? undefined}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            show(editingProduct ? 'Producto actualizado' : 'Producto creado');
            loadData();
          }}
        />
      )}

      {categoryModalOpen && (
        <CategoryFormModal
          slug={tenantSlug}
          category={editingCategory ?? undefined}
          onClose={() => setCategoryModalOpen(false)}
          onSaved={() => {
            show(editingCategory ? 'Categoría actualizada' : 'Categoría creada');
            loadData();
          }}
        />
      )}

      <Toast toast={toast} />

      {confirmTarget && (
        <ConfirmModal
          title={confirmTarget.type === 'product' ? 'Eliminar producto' : 'Eliminar categoría'}
          message={`¿Eliminar "${confirmTarget.name}"? Esta acción no se puede deshacer.${
            confirmTarget.productCount > 0
              ? ` Tiene ${countLabel(confirmTarget.productCount, 'producto', 'productos')}: no se van a ver en el menú hasta que les elijas otra categoría.`
              : ''
          }`}
          onConfirm={executeDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  );
}

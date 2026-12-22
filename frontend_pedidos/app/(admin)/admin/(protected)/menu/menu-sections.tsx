import Image from 'next/image';
import { MoveButtons, type MoveControls } from '@/components/admin/MoveButtons';
import { Switch } from '@/components/ui/Switch';
import type { CategoryResponseDto } from '@/lib/api/categories';
import type { ProductResponseDto } from '@/lib/api/products';
import { formatPrice } from '@/lib/utils/format';
import { isValidImageUrl } from '@/lib/utils/image';

export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Por qué un producto disponible no se ve en el menú público, si es por su categoría. */
function getCategoryIssue(
  product: ProductResponseDto,
  categories: CategoryResponseDto[] | null,
): string | null {
  if (!categories) return null;
  const category = categories.find((c) => c.id === product.categoryId);
  if (!category) return 'Sin categoría: no se ve en el menú';
  return category.isActive ? null : 'Categoría oculta: no se ve en el menú';
}

/** En el celular cada producto es una fila; desde `md`, una tarjeta con la foto grande. */
export function ProductsSection({
  products,
  categories,
  moveControls,
  onToggle,
  onDelete,
  onEdit,
}: {
  products: ProductResponseDto[];
  /** null mientras no se cargaron. */
  categories: CategoryResponseDto[] | null;
  moveControls: MoveControls | null;
  onToggle: (id: string, currentlyActive: boolean) => void;
  onDelete: (product: ProductResponseDto) => void;
  onEdit: (product: ProductResponseDto) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {products.map((p, i) => {
        const categoryIssue = getCategoryIssue(p, categories);
        return (
          <article
            key={p.id}
            className={`flex flex-col overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm ${
              p.isActive ? '' : 'opacity-75'
            }`}
          >
            <div className="flex flex-1 gap-3 p-3 md:flex-col md:gap-0 md:p-0">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 md:h-48 md:w-full md:rounded-none">
                {isValidImageUrl(p.imageUrl) ? (
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 64px, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span
                      className="material-symbols-outlined text-2xl text-muted md:text-4xl"
                      aria-hidden="true"
                    >
                      restaurant
                    </span>
                  </div>
                )}
                {!p.isActive && (
                  <div className="absolute inset-0 hidden items-center justify-center bg-black/35 md:flex">
                    <span className="rounded-lg bg-white/90 px-4 py-2 font-bold text-foreground shadow-sm">
                      Oculto
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 md:p-5 md:pb-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 font-bold leading-tight break-words text-foreground md:text-lg">
                    {p.name}
                  </h3>
                  <span className="whitespace-nowrap font-extrabold leading-tight text-primary md:text-lg">
                    {formatPrice(p.price)}
                  </span>
                </div>
                {p.description && (
                  <p className="mt-1 line-clamp-1 text-sm text-muted md:line-clamp-2">
                    {p.description}
                  </p>
                )}
                {categoryIssue && (
                  <p className="mt-1 flex items-start gap-1 text-xs font-semibold text-amber-800">
                    <span className="material-symbols-outlined text-base! leading-none!" aria-hidden="true">
                      visibility_off
                    </span>
                    {categoryIssue}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-black/5 py-0.5 pl-3 pr-1 md:py-2 md:pl-5 md:pr-3">
              <div className="flex items-center gap-2">
                <Switch
                  checked={p.isActive}
                  onChange={() => onToggle(p.id, p.isActive)}
                  label={`Mostrar ${p.name}`}
                />
                <span className="text-xs font-semibold text-muted">
                  {p.isActive ? 'Disponible' : 'Oculto'}
                </span>
              </div>
              <div className="flex">
                {moveControls && (
                  <MoveButtons
                    id={p.id}
                    name={p.name}
                    isFirst={i === 0}
                    isLast={i === products.length - 1}
                    controls={moveControls}
                  />
                )}
                <EditDeleteButtons name={p.name} onEdit={() => onEdit(p)} onDelete={() => onDelete(p)} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function CategoriesSection({
  categories,
  moveControls,
  onToggle,
  onDelete,
  onEdit,
}: {
  categories: CategoryResponseDto[];
  moveControls: MoveControls | null;
  onToggle: (id: string, currentlyActive: boolean) => void;
  onDelete: (category: CategoryResponseDto) => void;
  onEdit: (category: CategoryResponseDto) => void;
}) {
  return (
    <ul className="divide-y divide-black/5 overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm">
      {categories.map((c, i) => (
        <li
          key={c.id}
          className="flex flex-wrap items-center justify-between gap-x-4 px-3 py-2 md:px-5 md:py-3"
        >
          <div className={`flex min-w-0 grow items-baseline gap-2 ${c.isActive ? '' : 'opacity-60'}`}>
            <h3 className="min-w-0 font-bold break-words text-foreground">{c.name}</h3>
            <p className="shrink-0 text-sm text-muted">
              {countLabel(c.productCount, 'producto', 'productos')}
            </p>
          </div>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
            <div className="flex items-center gap-2">
              <Switch
                checked={c.isActive}
                onChange={() => onToggle(c.id, c.isActive)}
                label={`Mostrar ${c.name}`}
              />
              <span className="w-12 text-xs font-semibold text-muted">
                {c.isActive ? 'Visible' : 'Oculta'}
              </span>
            </div>
            <div className="flex">
              {moveControls && (
                <MoveButtons
                  id={c.id}
                  name={c.name}
                  isFirst={i === 0}
                  isLast={i === categories.length - 1}
                  controls={moveControls}
                />
              )}
              <EditDeleteButtons name={c.name} onEdit={() => onEdit(c)} onDelete={() => onDelete(c)} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function EditDeleteButtons({
  name,
  onEdit,
  onDelete,
}: {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Editar ${name}`}
        title="Editar"
        className="flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-black/5"
      >
        <span className="material-symbols-outlined">edit</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Eliminar ${name}`}
        title="Eliminar"
        className="flex size-11 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-500/10"
      >
        <span className="material-symbols-outlined">delete</span>
      </button>
    </>
  );
}

/** Mensaje cuando no hay nada para listar, con un botón si se puede hacer algo. */
export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: string;
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <span className="material-symbols-outlined mb-4 text-5xl text-muted" aria-hidden="true">
        {icon}
      </span>
      <p className="mb-1 text-lg font-semibold text-foreground">{title}</p>
      <p className="text-sm text-muted">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-5 h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all active:scale-95"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

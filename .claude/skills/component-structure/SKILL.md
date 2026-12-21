---
name: component-structure
description: Dónde va cada componente, cuándo es Server o Client Component y cómo funciona el carrito. Usar al crear o mover componentes o páginas, o al tocar el carrito.
---

# Estructura de componentes

Las rutas son relativas a `frontend_pedidos/`.

## 1. Ubicación

```
components/
├── admin/    # panel del dueño: OrderCard, CreateOrderModal, OrderPrintDialog...
├── public/   # sitio del cliente: CartBadge, AddToCartButton, ActiveOrderBanner...
└── ui/       # reutilizables sin lógica de negocio: StatusBadge
```

- Un componente que usa una sola pantalla puede quedar junto a su `page.tsx`, como `checkout/CheckoutContent.tsx`.
- Si lo usan dos o más pantallas del mismo lado, va en `admin/` o `public/`.
- Si lo usan los dos lados y no tiene lógica de negocio, va en `ui/`.
- Buscar si ya existe algo equivalente antes de crear uno nuevo, por ejemplo `ConfirmModal` o `Toast`.
- La lógica sin interfaz va en `lib/` y, si calcula algo, lleva su test al lado (`schedule.test.ts`).

## 2. Server o Client Component

Server Component por defecto. `"use client"` solo si el componente usa estado, efectos, eventos o APIs del navegador, y en el componente más chico posible.

El patrón habitual es una `page.tsx` de servidor que pide los datos y se los pasa a un componente cliente:

```tsx
export default async function Page({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params; // en Next 16, params es una promesa
  const tenant = await getTenantAvailability(slug);
  return <CheckoutContent slug={slug} tenant={tenant} />;
}
```

No calcular en el render nada que dependa de la hora actual o de `localStorage` dentro de un componente cliente: el HTML del servidor no coincidiría con el del navegador. Hacerlo en un efecto, después de montar.

## 3. Carrito

`lib/context/CartContext.tsx`, con React Context y sin librerías externas.

- **Es uno por local:** la clave de `localStorage` es `cart_<slug>`. La clave vieja `cart`, compartida entre locales, se borra al cargar.
- El provider se monta en `app/(public)/[tenant]/layout.tsx` con `slug={slug}` y `key={slug}`, para que cambiar de local reinicie el estado.
- Se lee después de montar y tolera que `localStorage` esté bloqueado o tenga datos corruptos.
- Se usa con `useCart()`. No duplicar el carrito en un estado local.

El precio del carrito es solo para mostrar: el backend calcula el total con el precio vigente.

## 4. Checklist

- [ ] ¿Está en la carpeta que corresponde y no duplica uno existente?
- [ ] ¿`"use client"` está solo donde hace falta?
- [ ] ¿`params` y `searchParams` se leen con `await`?
- [ ] ¿No hay lógica de negocio en `components/ui/`?
- [ ] ¿Se ve bien primero en celular?

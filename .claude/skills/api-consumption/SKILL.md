---
name: api-consumption
description: Cómo llama el frontend al backend, con la sesión, los errores y el seguimiento en tiempo real. Usar al leer o enviar datos, o al tocar lib/api.
---

# Consumo de la API

El contrato (endpoints, DTO y respuestas) está en `../backend_pedidos_online/documentation/API_REFERENCE.md`, desde la raíz del repositorio. Las rutas de abajo son relativas a `frontend_pedidos/`.

## 1. Un cliente y un archivo por módulo

Todo pasa por `apiClient` (`lib/api/client.ts`). Los componentes nunca usan `fetch` directo. Este cliente:

- Antepone `NEXT_PUBLIC_API_URL`.
- Envía la cookie de sesión con `credentials: 'include'`.
- Agrega `Content-Type: application/json`, salvo que el body sea `FormData`.
- Lanza `ApiError` (con `message` y `status`) si la respuesta no es exitosa.
- Devuelve `undefined` si la respuesta viene vacía, como en los borrados.

| Módulo del backend | Archivo | Rutas |
|---|---|---|
| `auth` | `lib/api/auth.ts` | `/auth/register`, `/auth/login`, `/auth/me` (sin slug) |
| `tenants` | `lib/api/tenants.ts` | `/:tenant/availability`, `/:tenant/admin/tenants`, `/:tenant/admin/schedule`, `/:tenant/admin/exceptions` |
| `categories` | `lib/api/categories.ts` | `/:tenant/categories` |
| `products` | `lib/api/products.ts` | `/:tenant/products` |
| `orders` | `lib/api/orders.ts` | `/:tenant/orders` |

```typescript
// lib/api/orders.ts
export function updateOrderStatus(
  slug: string,
  orderId: string,
  dto: { status: string; cancellationReason?: string },
) {
  return apiClient<OrderResponseDto>(`/${slug}/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}
```

## 2. Sesión del panel

El backend setea la cookie HttpOnly `access_token` en el login y en el registro. La respuesta es `{ success: true }`: **el token no viene en el body** y el frontend nunca lo ve.

- **Client Component:** llamar a la función de `lib/api`. La cookie viaja sola.
- **Server Component:** reenviar la cookie de la petición.

```tsx
const cookieStore = await cookies();
const session = await getMe(cookieStore.toString());
```

`app/(admin)/admin/(protected)/layout.tsx` valida la sesión y redirige a `/admin/login`. El slug del dueño sale de la sesión (`tenantSlug`), no de la URL.

## 3. Archivos

El logo, el banner y las fotos de productos se envían como `FormData`, sin fijar `Content-Type`. Límite: 5 MB por archivo, en JPG, PNG o WebP. `PATCH /:tenant/admin/tenants` es siempre multipart, aunque no lleve archivos.

## 4. Actualización de pedidos

- **Seguimiento del cliente:** SSE en `/:tenant/orders/:uuid/status-stream`, consumido en `PedidoContent.tsx`. El dato es el estado como texto plano (`event.data === 'LISTO'`), no JSON. Cerrar la conexión en `ENTREGADO`, `CANCELADO` o `NO_RETIRADO`, y al desmontar.
- **Panel del dueño:** polling cada 20 segundos, solo con la pestaña visible.

## 5. Checklist

- [ ] ¿La llamada está en `lib/api/<modulo>.ts`?
- [ ] ¿Ningún DTO envía `tenantId`?
- [ ] ¿Se distingue el error por `ApiError.status` cuando hace falta, por ejemplo en un 404?
- [ ] ¿La pantalla maneja carga, error y vacío?
- [ ] ¿Los tipos coinciden con `API_REFERENCE.md`, incluidos los `null`?

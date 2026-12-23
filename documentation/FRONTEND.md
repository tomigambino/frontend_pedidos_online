# Frontend — Sistema de Pedidos Online

## 1. Stack y versiones

- **Next.js** 16.5.3 (App Router, RSC por defecto)
- **React** 19.2.4 / React DOM 19.2.4
- **TypeScript** 5.x
- **Tailwind CSS** 4.x (PostCSS plugin)
- **ESLint** 9.x (config flat)
- **Vitest** 4.x para los tests de `lib/` (`npm test`)
- **qrcode-generator** para el QR del menú
- **Material Symbols** (Google Fonts) para los íconos. Se descargan solo los de `lib/icons.ts` (30 KB; la tipografía completa pesa 1,1 MB). Al usar uno nuevo hay que agregarlo ahí: si falta, se ve su nombre escrito y falla `lib/icons.test.ts`
- **Node** ≥20 (tipos en `@types/node`)

Variables de entorno usadas (`.env`):

| Variable | Valor ejemplo | Uso |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | Base URL del backend (API REST) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3001` | Origen público del frontend (para link del menú en admin) |
| `API_INTERNAL_URL` | `http://backend:3000` | Solo en el servidor: dirección de la API para las páginas que arma Next. Si falta, usa `NEXT_PUBLIC_API_URL` |

En producción `NEXT_PUBLIC_API_URL` es `/api`, en el mismo dominio. Las dos `NEXT_PUBLIC_` quedan fijas al construir la imagen (`frontend_pedidos/Dockerfile`). El despliegue completo está en `deploy/` del repositorio del backend.

---

## 2. Estructura de rutas

Grupos de layout (App Router):

```
app/
├── (public)/
│   ├── layout.tsx           # Carga tema CSS vars y tenant
│   └── [tenant]/
│       ├── layout.tsx       # getTenantAvailability + CSS vars dinámicas
│       ├── page.tsx         # Home del tenant (menú resumido)
│       ├── menu/page.tsx    # Menú completo
│       ├── carrito/page.tsx # Carrito (CartContext)
│       ├── checkout/page.tsx# Checkout con reglas de entrega/pago
│       ├── info/page.tsx    # Info del negocio (modal)
│       └── pedido/[uuid]/page.tsx # Seguimiento (EventSource)
├── (admin)/
│   └── admin/
│       ├── layout.tsx       # Wrapper simple
│       ├── login/page.tsx   # Login admin (cookie HttpOnly)
│       └── (protected)/
│           ├── layout.tsx   # getMe() + redirect + AdminSessionProvider
│           ├── dashboard/page.tsx
│           ├── menu/page.tsx
│           ├── pedidos/page.tsx
│           └── configuracion/page.tsx
└── register/page.tsx        # Registro de negocio (form completo)
```

### Tabla ruta → funcionalidad

| Ruta | Qué hace |
|---|---|
| `/[tenant]` | Home pública del tenant (resumen menú + botón ir al menú) |
| `/[tenant]/menu` | Catálogo completo con categorías, productos, AddToCart |
| `/[tenant]/carrito` | Carrito persistido en localStorage (`cart_<slug>`) |
| `/[tenant]/checkout` | Checkout: datos cliente, entrega, pago, validaciones, envío |
| `/[tenant]/info` | Modal con info del negocio (dir., horarios, WhatsApp) |
| `/[tenant]/pedido/[uuid]` | Seguimiento en tiempo real (EventSource) + stepper 4 pasos |
| `/` | Portada: qué es Pedilo, cómo entra un cliente y el acceso al panel |
| `/admin/login` | Login admin → setea cookie HttpOnly, redirect a `/admin/dashboard` |
| `/admin/restablecer#<código>` | Elegir una contraseña nueva con un enlace de un solo uso, sin sesión |
| `/admin/dashboard` | Métricas del día, pedidos activos (separa los de jornadas anteriores) y estado del local. Se actualiza cuando entra un pedido |
| `/admin/menu` | CRUD categorías y productos (modales) |
| `/admin/pedidos` | Lista con actualización automática, filtros, contadores por estado, acciones |
| `/admin/configuracion` | 7 secciones editables por sección (ver §9) |
| `/register` | Registro completo de negocio (email, pass, nombre, slug) |

---

## 3. Auth del admin

- **Cookie HttpOnly** seteada por el backend en `/auth/login` y `/auth/register`.
- `lib/api/client.ts`: todas las llamadas usan `credentials: 'include'` para enviar la cookie automáticamente.
- `app/(admin)/admin/(protected)/layout.tsx`: Server Component que usa `requireAdminSession()` (`lib/admin-session.ts`), que lee la cookie del request y llama `getMe`. Con un 401 → `redirect('/admin/login')`. Cualquier otra falla muestra `AdminError`, con un botón para reintentar (`error.tsx` en `admin/` y en `(protected)/`).
- `AdminSessionProvider` (client) expone `AdminSession` (email, tenantSlug, tenantName) vía contexto a todo el panel admin.
- `ResetPasswordForm` (`/admin/restablecer`): lee el código después del `#` del enlace, para que no llegue a los registros del servidor. Comparte `PasswordField` y `lib/utils/password.ts` con `ChangePasswordModal`.
- `AccountMenu` (encabezado del panel): cambiar la contraseña (`ChangePasswordModal`), que cierra las demás sesiones, y cerrar sesión en este dispositivo o en todos. Al salir se recarga la página, para no dejar datos en memoria.

---

## 4. Multi-tenant en el front

- **Slug en URL**: `app/(public)/[tenant]/` — el slug identifica al negocio.
- **Layout público** (`app/(public)/[tenant]/layout.tsx`): `getTenantAvailability(slug)` en RSC; inyecta CSS vars `--color-primary` y `--color-secondary` en `style` del contenedor raíz.
- **Tema dinámico**: componentes consumen `var(--color-primary)`, `var(--color-secondary)`, `var(--color-foreground)`, `var(--color-muted)` definidas en `globals.css` y sobrescritas por tenant. No hay modo oscuro.
- Piezas compartidas de las pantallas públicas: `PublicHeader`, `PublicBottomNav`, `QuantityStepper`, `ClosedNotice` y `DelayNotice`. En el menú, `PublicBottomNav` incluye `CartBar` (cantidad y total de los productos, sin el envío) cuando hay algo en el carrito.

---

## 5. Carrito

- **Contexto**: `CartContext` (`lib/context/CartContext.tsx`) — provider en `app/(public)/[tenant]/layout.tsx` (client boundary implícito).
- **Clave localStorage**: `cart_<slug>`. Cada local tiene su propio carrito. La clave vieja `cart`, compartida entre locales, se elimina al cargar.
- El provider recibe `slug` y se monta con `key={slug}`, así el estado se reinicia al cambiar de local.
- **No encontrado:** las páginas públicas piden sus datos con `orNotFound()` (`lib/api/or-not-found.ts`). Si la API responde 404, o 400 por un código de pedido mal copiado, muestran el `not-found.tsx` del local o del pedido. Los demás errores siguen dando 500. `app/not-found.tsx` cubre las direcciones que no existen.
- **Vista previa del enlace** (WhatsApp y redes): el layout de `/[tenant]` arma el título, la descripción y las etiquetas Open Graph con `lib/utils/share-preview.ts`. El logo se le pide a Cloudinary en JPG de 600×600 con fondo blanco. Sin descripción usa un texto general; sin logo, no lleva imagen.
- **Local cerrado** (`tenant.isOpen = false`, interruptor manual): `components/public/ClosedNotice.tsx` avisa en el menú, el carrito y el checkout. No se puede agregar productos, continuar ni enviar el pedido; el carrito guardado se conserva y se puede editar o vaciar. El próximo turno que muestra el aviso es orientativo.

---

## 6. Checkout

Archivo: `app/(public)/[tenant]/checkout/CheckoutContent.tsx`

**Reglas de entrega y pago**:

| Tipo de entrega | Métodos de pago permitidos |
|---|---|
| `RETIRO_LOCAL` | Efectivo, Transferencia, **Tarjeta de débito** |
| `ENVIO_DOMICILIO` | Efectivo, Transferencia (tarjeta **excluida**) |

**Costo de envío**:
- Fijo: si `tenant.deliveryCostEnabled && tenant.deliveryCost != null` → suma al total.
- "A coordinar": si delivery habilitado pero sin costo fijo → **checkbox obligatorio** "Aceptá el acuerdo de envío" (`deliveryAgreed`), muestra "A coordinar" en resumen, **no suma al total**.

**Validaciones**:
- Nombre: letras, espacios y apóstrofes, 2 como mínimo (`lib/utils/customer-form.ts`).
- Teléfono: con código de área obligatorio (`lib/utils/phone.ts`).
- Con cuánto paga (efectivo, opcional): no puede ser menor al total. Se muestra el vuelto (`CashAmountField`).
- Dirección (solo envío): requerido, debe contener letras y números.
- Checkbox acuerdo (envío sin costo fijo): obligatorio.

**Total mostrado**: en el carrito, solo los productos; si hay costo fijo, se informa aparte ("Envío a domicilio: + $X"), porque todavía no se eligió la entrega. En el checkout, `subtotal + costo fijo de envío` en envíos a domicilio. El envío "a coordinar" no se suma. Coincide con el total que guarda el backend. En el seguimiento, el panel y el recibo el desglose sale de `lib/utils/order-totals.ts`.

**Horario de entrega o retiro**: el cliente puede elegir uno dentro del turno objetivo (`buildTimeOptions` en `lib/utils/schedule.ts`), desde ahora más la demora y hasta el cierre. "Lo antes posible" aparece solo con el local abierto y dentro del turno; fuera del turno hay que elegir un horario. Si no queda turno, el botón se deshabilita.

**Cierre con el checkout abierto**: el backend rechaza el pedido, se muestra su mensaje y `router.refresh()` actualiza los datos del local. No se pierden el carrito ni el formulario.

---

## 7. Seguimiento de pedido

Archivo: `app/(public)/[tenant]/pedido/[uuid]/PedidoContent.tsx`

- **EventSource** a `/{slug}/orders/{uuid}/status-stream` (SSE).
- `hooks/useOrderTracking.ts` maneja la conexión: si se corta, se reconecta sola con esperas cada vez más largas y avisa en pantalla.
- **Hora estimada**: "Llega aprox." en envíos y "Listo aprox." en retiros, desde que el local confirma.
- **Cierre automático** en estados terminales: `ENTREGADO`, `CANCELADO`, `NO_RETIRADO`.
- **Stepper** 4 pasos: `PENDIENTE → EN_PREPARACION → LISTO → ENTREGADO` (iconos + barra de progreso).
- **Pantalla aparte** para `CANCELADO` / `NO_RETIRADO` (icono rojo, motivo de cancelación si existe).
- Botón WhatsApp con link prellenado. Los enlaces al WhatsApp del local se arman con `whatsappUrl` (`lib/utils/phone.ts`), que agrega el código de país. Si el número está incompleto, el botón no se muestra.
- **Banner de pedido activo**: el UUID se guarda en `localStorage` (`pedido_activo_<slug>`) y la portada muestra `ActiveOrderBanner` mientras el pedido no llegue a un estado terminal.

---

## 8. Panel admin de pedidos

Archivos: `app/(admin)/admin/(protected)/pedidos/page.tsx` + `components/admin/PedidosPageClient.tsx`

- **Actualización**: la lista se refresca sola con la pestaña visible, y en el momento cuando entra un pedido (evento `pedidos:nuevos`).
- **Aviso de pedido nuevo** (`NewOrderAlert` y `hooks/useNewOrderAlert.ts`): está en el layout del panel, así que funciona en todas las pantallas. Consulta los pendientes cada 15 s con un Web Worker, que sigue andando con la pestaña tapada. Suena y muestra una notificación; el sonido se repite hasta que alguien toca la página (corta en todas las pestañas del navegador) o la notificación, o hasta que esos pedidos dejan de estar pendientes. Los pedidos ya avisados se guardan en `alerted_orders_<slug>`. No avisa por los que carga el propio local. Hace falta el panel abierto y el dispositivo encendido; en Android Chrome suena, pero no muestra la notificación.
- **Cobro**: `OrderPayment` marca el pedido como cobrado o lo deshace, y muestra con cuánto paga y el vuelto, también después de cobrado. Si es en efectivo y el cliente no lo completó, lo avisa (`isCashAmountMissing`). El recibo impreso muestra lo mismo.
- **Demora**: `OrderEstimate` ajusta la demora al confirmar y la hora estimada después (−10, +10, +20).
- **Filtros**: búsqueda por texto, rango de fechas (`dateFrom`/`dateTo`), estado (select). "Hoy" pide la jornada en curso (`jornada=actual`), no el día calendario.
- **Paginación**: 30 pedidos por página (`ORDERS_PAGE_SIZE`), con `components/admin/Pagination.tsx`. Los controles aparecen solo si hay más de una página. El polling conserva la página; cambiar un filtro vuelve a la primera.
- **Contadores por estado**: `getOrderCounts` devuelve `Record<OrderStatus, number>` mostrados en chips.
- **Pedido manual**: el botón "Crear pedido" abre `CreateOrderModal`, que usa `POST /:tenant/orders/admin`: no tiene el límite de pedidos por minuto del checkout.
- **Impresión**: `OrderPrintDialog` imprime la comanda de cocina y el recibo del cliente.
- **Número de pedido**: se muestra con `lib/utils/order-code.ts`.
- **Acciones por estado** (máquina de estados del backend):
  - `PENDIENTE` → `EN_PREPARACION` / `CANCELADO`
  - `EN_PREPARACION` → `LISTO` / `CANCELADO`
  - `LISTO` → `ENTREGADO` / `NO_RETIRADO`
  - Terminales (`ENTREGADO`, `CANCELADO`, `NO_RETIRADO`) → sin acciones.
  - `CANCELADO` y `NO_RETIRADO` piden confirmación antes, porque no se pueden deshacer.

---

## 9. Configuración del negocio

Archivos en `app/(admin)/admin/(protected)/configuracion/`: `config-manager.tsx` tiene los datos y el guardado, y `sections/` una pieza por sección.

**Secciones** (`sections/config-section.tsx`): en el celular se pliegan y muestran un resumen o qué dato falta; desde `md` quedan abiertas, con un índice al costado que acompaña el scroll.

**Estado del local** (`components/admin/ShopStatusCard.tsx`, también en el Dashboard): `getShopStatus` (`lib/utils/shop-status.ts`) combina el interruptor manual `isOpen` con los horarios para decir si entran pedidos ahora.


| Sección | ID | Campos clave |
|---|---|---|
| Información General | `general` | name, whatsapp, description, address |
| Apariencia | `apariencia` | logo, banner, primaryColor, secondaryColor |
| Datos Bancarios | `bancarios` | bank, cbu, alias, accountHolder |
| Entrega y demora | `delivery` | deliveryCostEnabled, deliveryCost, pickupDelayMinutes, deliveryDelayMinutes |
| Horarios de Atención | `horarios` | CRUD franjas por día (ScheduleSection). Los horarios y las excepciones viven en `config-manager.tsx`, así el estado del local se actualiza al cambiarlos |
| Excepciones | `excepciones` | Fechas puntuales abierto/cerrado (ExceptionsSection) |
| Link del Menú | `menu-link` | URL pública copiable (MenuLinkSection) y QR con vista previa y descarga en PDF o imagen (`menu-qr.tsx`) |

**Edición por sección**: botón "Editar" → formulario inline → "Guardar cambios" / "Cancelar" (revierte solo esa sección). Se envían solo los campos de la sección editada (`SECTION_FIELDS`). Abrir otra con cambios sin guardar pide confirmación.

**Subida/borrado logo y banner**: `updateTenant` (multipart) + `deleteTenantLogo/Banner`. Previews `blob:` locales antes de guardar.

**Validación bancaria todo-o-nada**: si se completa **alguno** de los 4 campos (banco, CBU, alias, titular) → **obligatorios los 4**. Muestra error inline y bloquea guardado.

---

## 10. Convenciones

- **Zona horaria de la app**: `APP_TIMEZONE = 'America/Argentina/Buenos_Aires'` (`lib/utils/schedule.ts`). Todo lo que dependa del "día de hoy" se resuelve con `Intl` + `timeZone`, nunca con `new Date()` directo ni getters locales, que usarían la zona del runtime (UTC en producción) y devuelven el día equivocado cerca de medianoche.
- **Día ISO → 1..7 (Lun=1)**: `getIsoDayOfWeek()`. Los componentes públicos resuelven el horario mostrado con `getTargetShift()` y, si no hay turno objetivo, con `getEffectiveDaySchedule()`; el formato sale de `formatSlot()`.
- **Fecha y hora locales del negocio**: `getZonedDateKey()` (`lib/utils/schedule.ts`) resuelve la fecha civil en `APP_TIMEZONE`; la usan `today()` (`lib/dates.ts`) y los formateadores de `lib/utils/format.ts`.
- **Formato precios**: `formatPrice` de `lib/utils/format.ts`.
- **Nombres de estados, pagos y entregas**: `lib/order-labels.ts`.
- **Listados completos**: `getProducts` y `getCategories` (y sus versiones del panel) traen todas las páginas con `fetchAllPages` (`lib/api/pagination.ts`).
- **Interruptores**: `components/ui/Switch.tsx`.
- **Orden del menú**: las flechas (`MoveButtons`) aparecen con la lista completa a la vista. En productos hay que elegir una categoría.
- **Categorías ocultas o borradas**: sus productos no salen en el menú público. En el panel (`menu/menu-sections.tsx`) lo avisa cada producto.
- **Búsquedas en listas**: comparar con `normalizeText` (`lib/utils/text.ts`), que ignora acentos y mayúsculas.
- **Imágenes remotas**: solo `res.cloudinary.com` (configurado en `next.config.ts` `images.remotePatterns`).
- **Íconos**: **Material Symbols** (fuente Google Fonts, clase `material-symbols-outlined`).
- **Estilos**: Tailwind 4 (CSS-first), variables CSS para tema, utilidades `bg-[var(--color-primary)]`, etc.

---

## 11. Pendiente

Los pendientes de los dos repositorios están en el backend: `context/PENDING.md` (deuda técnica y errores) y `documentation/ROADMAP.md` (funcionalidades).

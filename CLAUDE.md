# Frontend: Sistema de Pedidos Online

Menú público de cada local y panel del dueño. Next.js 16 (App Router), React 19, TypeScript y Tailwind 4.

- Código: `frontend_pedidos/`. Los comandos se corren desde ahí.
- Backend: repositorio aparte, en la carpeta hermana `../backend_pedidos_online`.
- Next.js 16 tiene cambios que rompen con versiones anteriores. Leer `frontend_pedidos/AGENTS.md` antes de escribir código.

## Cómo trabajar

- Responder en español.
- **Plan previo solo en cambios grandes:** una pantalla o un flujo nuevo, una reorganización de rutas o algo que toque los dos repositorios. En ese caso, presentar los archivos y el enfoque, y esperar la aprobación. Lo que Tomás pide de forma directa se hace sin plan previo. No hay límite de archivos por iteración.
- No agregar funcionalidades, campos ni pantallas que nadie pidió. Si parecen útiles, proponerlos.
- Si la documentación y el código no coinciden, manda el código. Avisar y corregir la documentación.
- Al terminar un cambio, actualizar `documentation/FRONTEND.md` si quedó viejo. Los pendientes de los dos repositorios están en el backend: `context/PENDING.md` y `documentation/ROADMAP.md`.

### Commits

- Formato: `tipo(alcance): descripción` en español. Ejemplo: `fix(horario, whatsapp): mostrar horario elegido en la comanda`.
- No agregar a Claude como coautor.
- Hacer push solo cuando Tomás lo pide.

## Comandos

```bash
npm run dev      # http://localhost:3001 (necesita el backend en el puerto 3000)
npm test         # tests unitarios con Vitest (lib/**/*.test.ts)
npm run lint
npm run build    # también verifica los tipos
```

Variables en `frontend_pedidos/.env.local`: `NEXT_PUBLIC_API_URL` (backend) y `NEXT_PUBLIC_APP_URL` (origen del enlace al menú que muestra el panel).

## Reglas

### Rutas
- Público: `app/(public)/[tenant]/...`. Panel: `app/(admin)/admin/(protected)/...`, sin slug en la URL.
- Registro de un negocio: `/register`. `/registro` es un resto sin contenido.
- En Next 16, `params`, `searchParams` y `cookies()` son promesas: siempre con `await`.

### Datos
- Toda llamada al backend pasa por `lib/api/<modulo>.ts`, que usa `apiClient`.
- La sesión es una cookie HttpOnly que setea el backend. Nunca guardar el token en `localStorage`.
- No enviar `tenantId`: el backend lo resuelve por el slug o por la sesión.
- Los estados de pedido son los del enum del backend, sin inventar ni renombrar.
- Cada pantalla que pide datos maneja carga, error y vacío.

### Pedidos y horarios
- **Se trabaja por jornada, no por día calendario.** Abrir el 22/10 a las 22:00 y cerrar el 23/10 a la 01:00 es una sola jornada.
- Fechas y horas: usar `lib/utils/schedule.ts` y `lib/dates.ts`, que trabajan en hora argentina. No usar `new Date()` con getters locales para saber qué día es.
- Número de pedido: mostrarlo con `lib/utils/order-code.ts`, que también cubre los pedidos viejos sin número.
- El total ya viene del backend con el envío incluido. No volver a sumarlo.

### Interfaz
- Diseñar primero para celular.
- Los colores de marca salen de `var(--color-primary)` y `var(--color-secondary)`, nunca fijos.
- Server Component por defecto. `"use client"` solo si hay estado, eventos o APIs del navegador, y en el componente más chico posible.
- Imágenes que vienen de la API: validar con `isValidImageUrl` (`lib/utils/image.ts`) antes de usar `next/image`.

## Dónde buscar

| Archivo | Contenido |
|---|---|
| `documentation/FRONTEND.md` | Rutas, pantallas y convenciones del frontend |
| `../backend_pedidos_online/documentation/API_REFERENCE.md` | Endpoints, DTO y respuestas. No hay copia en este repositorio |
| `../backend_pedidos_online/documentation/documentation_sistema_pedidos_online_V3.md` | Reglas de negocio y casos de uso |

Las skills están en `.claude/skills/`: `api-consumption`, `component-structure` y `tenant-theming`.

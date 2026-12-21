# Frontend de pedidos online

Menú público de cada local y panel del dueño, con Next.js 16, React 19 y Tailwind 4.

## Requisitos

- Node.js 20 o superior
- El backend encendido en `http://localhost:3000`

## Puesta en marcha

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Crear `.env.local`:

   ```
   NEXT_PUBLIC_API_URL=http://localhost:3000
   NEXT_PUBLIC_APP_URL=http://localhost:3001
   ```

3. Iniciar la aplicación en `http://localhost:3001`:

   ```bash
   npm run dev
   ```

| Dirección | Qué es |
|---|---|
| `/register` | Registro de un negocio |
| `/<slug>` | Menú público del local |
| `/admin/login` | Ingreso al panel |

## Verificación

```bash
npm test
npm run lint
npm run build
```

## Documentación

- [Pantallas y convenciones](../documentation/FRONTEND.md)
- Endpoints y reglas de negocio: carpeta `documentation/` del repositorio del backend

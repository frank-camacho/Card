# Bitácora de cambios

Formato por entrada:
- Fecha y hora (UTC)
- Archivo editado
- Descripción breve de los cambios

- 2025-12-04T22:07:02+01:00 - backend/src/modules/orders/orders.service.ts - Precio por carta configurable via env y asignacion estricta de definiciones sin repetidos.
- 2025-12-04T22:08:56+01:00 - backend/src/modules/inventory/inventory.service.ts - Deriva total de definiciones por serie desde catalogo, asigna lotId en progreso mensual y añade helper getUserProgressForYear.
- 2025-12-04T22:09:32+01:00 - backend/src/modules/inventory/inventory.repository.ts - Eliminado TODO de filtros cruzados, dejando claro que el filtrado por catalogo se maneja en el servicio.
- 2025-12-04T22:13:44+01:00 - backend/src/modules/unlocks/unlocks.service.ts - Derivacion de lotId para unlocks mensuales usando inventario y se mantienen IDs de artworks generados, removiendo TODOs.
- 2025-12-04T22:16:21+01:00 - frontend/app/src/api/cards.ts - Nuevo helper de API para listar, generar, crear, actualizar y eliminar definiciones de cartas (requiere endpoints correspondientes en backend para CRUD).
- 2025-12-04T22:18:56+01:00 - backend/src/modules/catalog/* - Añadidos endpoints CRUD para definiciones de cartas (create/read/update/delete) y validación de referencias en servicio/repositorio.
- 2025-12-04T22:19:40+01:00 - frontend/app/src/api/cards.ts - Ajustado BASE a /catalog/catalog/cards para alinearse con rutas actuales del backend.
- 2025-12-07T19:30:09+01:00 - frontend/admin/src/api/cards.ts - Helper fetch nativo para CRUD de definiciones de cartas y generación por lote, alineado con rutas actuales.
- 2025-12-07T19:32:04+01:00 - frontend/admin/src/components/forms/CardDefinitionForm.tsx y routes/CardsDefinitionPage.tsx - Integración básica del helper: construcción de payload y funciones CRUD reutilizables para el panel admin.
- 2025-12-07T19:34:17+01:00 - backend/src/modules/catalog/catalog.routes.ts y helpers de cards en frontend - Simplificado prefijo a /api/catalog/cards (sin doble /catalog); helpers actualizados.
- 2025-12-07T19:39:28+01:00 - frontend/app (App.tsx, main.tsx, DashboardPage.tsx) y frontend/admin (App.tsx, main.tsx, AdminDashboardPage.tsx) - Dashboards básicos para usuario y admin con métricas mock e integración de React.
- 2025-12-07T19:43:36+01:00 - frontend/app/src/data/mockData.ts y frontend/admin/src/data/mockData.ts - Datos dummy (usuarios, inventario, pedidos, previews con imágenes de prueba) conectados a los dashboards.
- 2025-12-07T19:47:38+01:00 - frontend/app y frontend/admin estilos - Se añadieron styles.css y se migraron dashboards a clases reutilizables con layout consistente.
- 2025-12-07T19:51:05+01:00 - frontend/app y frontend/admin shells - Se agregaron AppShell/AdminShell con topbar, sidebar y layout; estilos extendidos para navegación y acciones.
- 2025-12-07T19:57:19+01:00 - index.html local y api/http.ts en app - Landing local con instrucciones y enlaces; cliente Axios base http://localhost:3000/api por defecto.
- 2025-12-07T20:00:23+01:00 - start-local.ps1 e index.html - Script para lanzar backend y frontends en paralelo y abrir URLs locales; landing actualizada con la instrucción rápida.
- 2025-12-07T20:07:14+01:00 - backend rutas raíz - Añadidos endpoints de bienvenida en /, /api y /api/catalog para evitar 404 en local.
- 2025-12-07T20:10:19+01:00 - frontend/app y admin package.json - Añadidos scripts dev/build/preview para Vite; scripts de arranque usarán npm run dev correctamente.
- 2025-12-07T20:12:19+01:00 - index.html - Añadido rel=\"noopener noreferrer\" en links y clase para evitar estilos inline.

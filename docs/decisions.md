# Decisiones V1 NJevents CRM

## Objetivo

Crear una V1 navegable y funcional para validar internamente el CRM operativo de NJevents sin depender todavía de backend, autenticación real ni integraciones externas.

## Contexto utilizado

- Repositorio objetivo: `andreescugm/njevents`.
- Dossier local: `/Users/rumicain/njevents`.
- El dossier estaba vacío antes de inicializar el proyecto.
- La web pública `njevents.es` se revisó como referencia de posicionamiento: comunica profesionales para eventos, más de 150 profesionales, más de 200 clientes, más de 3000 servicios anuales y una oferta amplia de camareros, cocineros, DJ, sonido, iluminación, barras, fotografía, vídeo, fotomatón, plataforma 360, sumiller, animación, decoración y música en vivo. La V1 traduce esa amplitud de servicios a una herramienta interna más densa y operativa.

## Arquitectura

- SPA React con Vite y TypeScript.
- Rutas hash gestionadas desde estado React para permitir enlaces compartibles sin introducir un router externo todavía.
- Modelos definidos en `src/types.ts`.
- Datos mock normalizados en `src/mockData.ts`.
- Componentes reutilizables integrados en `src/main.tsx` para acelerar la V1; una V2 de ingeniería debería separarlos por dominio.
- CSS propio en `src/styles.css` para controlar layout, responsive, tablas, badges, dashboard, kanban, calendario, drawer y formularios.
- Estado local persistido en `localStorage` como puente antes de backend.
- Autenticación V1 por credenciales locales y matriz de permisos frontend por rol.
- Los informes post-servicio son la fuente de verdad para incidencias, calificaciones y trabajos realizados en la ficha del camarero.

## Modelo de producto

La V1 modela las relaciones principales:

- Cliente/lead con eventos.
- Evento con cliente, servicios, trabajadores, proveedores, tareas, presupuesto y documentos.
- Presupuesto con líneas de servicio.
- Trabajador con disponibilidad y eventos asignados.
- Proveedor con eventos y servicios asociados.
- Actividad asociada a entidades.

## Decisiones UX/UI

- Sidebar fijo en desktop y menú móvil en tablet/móvil.
- Header con búsqueda global y acciones rápidas.
- Dashboard orientado a riesgos, próximos eventos, presupuesto y personal.
- Detalles de evento diseñados para responder rápidamente: qué es, para quién, cuándo, dónde, qué incluye, cuánto vale, qué falta y quién está asignado.
- Paleta cálida basada en blanco roto, negro carbón y champán, con estados operativos claros.
- Tablas densas pero legibles, badges de estado, chips de servicio, timeline, checklist y drawer de creación.

## Limitaciones conscientes

- No hay backend ni base de datos remota.
- Las acciones modifican estado local y persisten en el navegador vía `localStorage`; no hay sincronización multiusuario.
- El login es simulado.
- El login valida credenciales locales de demo, pero no usa servidor ni sesiones seguras.
- No hay subida real de documentos.
- Los permisos por rol existen en frontend; falta enforcement en backend.
- Los gráficos son barras CSS, no librería de analítica.
- La asignación de personal es una acción rápida de V1; todavía no resuelve disponibilidad real ni conflictos.

## Próximos pasos V2

1. Migrar navegación a React Router o Next.js App Router.
2. Separar pantallas y componentes en módulos por dominio.
3. Añadir backend con API REST o tRPC.
4. Usar PostgreSQL o Supabase con Prisma.
5. Implementar autenticación y RBAC por rol.
6. Persistir entidades y acciones.
7. Añadir calendario real con drag and drop.
8. Crear editor de presupuestos con versiones, PDF y envío por email.
9. Implementar carga documental con almacenamiento seguro.
10. Añadir disponibilidad real de trabajadores y conflictos de asignación.
11. Incorporar analítica financiera real: márgenes, costes, facturación y conversión.
12. Crear tests unitarios y e2e para flujos críticos.

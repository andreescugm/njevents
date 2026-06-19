# NJevents CRM interno

V1 funcional de una aplicación web interna para centralizar la operación de NJevents: CRM comercial, eventos, presupuestos, equipo, proveedores, tareas, documentación, calendario, informes y configuración.

## Estado del proyecto

- Repositorio objetivo: `andreescugm/njevents`
- Carpeta local de trabajo: `/Users/rumicain/njevents`
- El repositorio remoto estaba vacío al clonarlo, por lo que la V1 se inicializó dentro de este mismo checkout.
- La app usa datos mock locales con persistencia en `localStorage` para validar experiencia, navegación y modelo operativo antes de conectar backend real.

## Stack

- React
- TypeScript
- Vite
- CSS propio
- `lucide-react` para iconografía
- Datos mock en `src/mockData.ts`

## Instalación

```bash
npm install
```

## Ejecución local

```bash
npm run dev
```

Abre la URL que muestre Vite, normalmente:

```text
http://localhost:5173
```

## Build de verificación

```bash
npm run build
```

## Pantallas incluidas

- Login con usuario, contraseña y roles
- Dashboard operativo
- CRM de leads y clientes
- Detalle de cliente/lead
- Eventos con tabla y kanban
- Detalle de evento
- Calendario operativo
- Catálogo de servicios
- Presupuestos
- Detalle de presupuesto
- Trabajadores
- Detalle de trabajador
- Proveedores
- Tareas y checklist
- Urgencias y notificaciones por rol
- Documentos
- Informes
- Configuración

## Funcionalidad V1

- Navegación real entre pantallas con rutas hash compartibles, por ejemplo `#/events/e-1`.
- Buscador global aplicado a CRM, eventos, trabajadores, locales, servicios, informes y urgencias.
- Filtros básicos por estado o rol.
- Detalles dinámicos por ID.
- Acciones funcionales en estado local: crear lead, crear evento, crear presupuesto, alta de trabajador, convertir lead en cliente, avanzar presupuesto, asignar trabajador, añadir/quitar/sustituir camareros en eventos, responder urgencias, marcar evento listo con validación, completar/reabrir tareas.
- Dashboard con KPIs calculados, próximos eventos, alertas críticas generadas desde datos, tareas urgentes, barras de rendimiento y actividad reciente.
- Datos mock coherentes entre clientes, eventos, presupuestos, servicios, equipo, proveedores, tareas y documentos.
- Panel de notificaciones con alertas operativas.
- Roles incluidos: `admin/admin`, `direccion/direccion`, `gestion/gestion`, `finanzas/finanzas`, `camarero/camarero`.
- Usuarios adicionales para probar urgencias grupales de camareros: `camarero2/camarero2`, `camarero3/camarero3`, `camarero4/camarero4`.
- Buscador global con resultados clasificados por categoría: camareros, locales, eventos, servicios, informes, urgencias, leads y clientes.
- Locales con preferencias e incompatibilidades de camareros.
- Informes post-servicio relacionados con eventos, locales y ficha de trabajador.
- Urgencias con indicador rojo, destinatarios por rol, respuestas de camareros y panel de gestión con puntuación, disponibilidad, compatibilidad con local e incidencias.
- Sugerencias de camareros ordenadas por recomendación dentro del detalle de evento.
- Estado operativo de camarero con explicación del evento/local/horario cuando está ocupado.
- Panel de camarero restringido: no muestra valoraciones internas, incidencias privadas ni datos administrativos.

## Estructura principal

```text
src/
  main.tsx       App, layout, pantallas y componentes reutilizables
  mockData.ts    Datos simulados realistas de NJevents
  types.ts       Modelo de datos TypeScript
  styles.css     Sistema visual y responsive
docs/
  decisions.md   Decisiones de arquitectura, producto y próximos pasos
```

## Qué está simulado

- Autenticación real de servidor.
- Backend y persistencia remota.
- Envío de presupuestos.
- Subida y descarga de documentos.
- Confirmación real de proveedores y trabajadores.
- Facturación y analítica.
- Autenticación real y permisos aplicados por servidor.

La arquitectura deja estos puntos preparados para migrar a API, base de datos y permisos reales.

import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Cog,
  Euro,
  FileText,
  Filter,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  UserRound,
  WalletCards,
  X
} from "lucide-react";
import "./styles.css";
import { activity, clients, documents, events, providers, quotes, serviceReports, services, tasks, urgencies, users, venues, venueWorkerPreferences, workers } from "./mockData";
import type { AppRoute, Client, EventItem, Quote, Role, ServiceReport, Task, Urgency, UrgencyResponse, User, Venue, VenueWorkerPreference, Worker } from "./types";

type DrawerKind = "lead" | "event" | "quote" | "worker" | null;
type ToastState = { message: string; id: number } | null;
type AppStore = ReturnType<typeof useLocalState>;

const STORAGE_KEY = "njevents-crm-v2-state";

const navItems: { route: AppRoute; label: string; icon: React.ElementType }[] = [
  { route: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { route: "crm", label: "CRM", icon: Users },
  { route: "events", label: "Eventos", icon: CalendarDays },
  { route: "calendar", label: "Calendario", icon: ClipboardCheck },
  { route: "quotes", label: "Presupuestos", icon: WalletCards },
  { route: "services", label: "Servicios", icon: PackageCheck },
  { route: "workers", label: "Trabajadores", icon: UserRound },
  { route: "providers", label: "Proveedores", icon: BriefcaseBusiness },
  { route: "tasks", label: "Tareas", icon: ListChecks },
  { route: "urgencies", label: "Urgencias", icon: AlertTriangle },
  { route: "documents", label: "Documentos", icon: FileText },
  { route: "reports", label: "Informes", icon: BarChart3 },
  { route: "settings", label: "Configuración", icon: Cog }
];

const roleRoutes: Record<Role, AppRoute[]> = {
  Dirección: ["dashboard", "crm", "events", "calendar", "quotes", "services", "workers", "providers", "tasks", "urgencies", "documents", "reports", "settings"],
  Admin: ["dashboard", "crm", "events", "calendar", "quotes", "services", "workers", "providers", "tasks", "urgencies", "documents", "reports", "settings"],
  Gestión: ["dashboard", "crm", "events", "calendar", "quotes", "services", "workers", "providers", "tasks", "urgencies", "documents", "reports"],
  Finanzas: ["dashboard", "quotes", "services", "events", "reports", "documents", "urgencies"],
  Camarero: ["dashboard", "calendar", "tasks", "urgencies", "workers"],
  Comercial: ["dashboard", "crm", "events", "calendar", "quotes", "services", "tasks", "urgencies", "documents"],
  Producción: ["dashboard", "events", "calendar", "services", "workers", "providers", "tasks", "urgencies", "documents"],
  "Coordinador de evento": ["dashboard", "events", "calendar", "workers", "tasks", "urgencies", "documents"],
  "RRHH / Staff Manager": ["dashboard", "workers", "calendar", "tasks", "urgencies", "documents"]
};

const internalRoles: Role[] = ["Admin", "Dirección", "Gestión"];

function canAccess(user: User, route: AppRoute) {
  if (route === "login") return true;
  return roleRoutes[user.role]?.includes(route) ?? false;
}

function canSeeInternalWorkerData(user: User) {
  return internalRoles.includes(user.role);
}

function canManageReports(user: User) {
  return internalRoles.includes(user.role);
}

const statusTone: Record<string, string> = {
  Nuevo: "info",
  Contactado: "info",
  "En presupuesto": "production",
  "Presupuesto enviado": "pending",
  Negociación: "pending",
  Confirmado: "success",
  Perdido: "danger",
  Archivado: "muted",
  Lead: "info",
  "En producción": "production",
  "Equipo pendiente": "danger",
  "Listo para ejecutar": "success",
  "En curso": "production",
  Finalizado: "dark",
  Facturado: "dark",
  Cancelado: "danger",
  Borrador: "muted",
  Enviado: "pending",
  Visto: "info",
  Aceptado: "success",
  Rechazado: "danger",
  Caducado: "danger",
  Disponible: "success",
  Ocupado: "production",
  "Pendiente documentación": "pending",
  Inactivo: "muted",
  Preferente: "dark",
  Pendiente: "pending",
  Respondida: "info",
  "En curso tarea": "production",
  Bloqueada: "danger",
  Completada: "success",
  Vista: "info",
  Resuelta: "success",
  Preferido: "success",
  "No recomendado": "danger",
  "Sí, puedo ir": "success",
  "No puedo ir": "danger"
};

function money(value: number) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

function readPersistedState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as Partial<{
      eventState: EventItem[];
      taskState: Task[];
      quoteState: Quote[];
      clientState: Client[];
      workerState: Worker[];
      venueState: Venue[];
      preferenceState: VenueWorkerPreference[];
      reportState: ServiceReport[];
      urgencyState: Urgency[];
    }> : null;
  } catch {
    return null;
  }
}

function mergeById<T extends { id: string }>(items: T[] | undefined, defaults: T[]) {
  if (!items || items.length === 0) return defaults;
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const mergedDefaults = defaults.map((defaultItem) => ({ ...defaultItem, ...itemMap.get(defaultItem.id) } as T));
  const customItems = items.filter((item) => !defaults.some((defaultItem) => defaultItem.id === item.id));
  return [...mergedDefaults, ...customItems];
}

function normalizeWorkers(items: Worker[]) {
  return items.map((worker) => ({
    ...worker,
    experience: worker.experience ?? "Experiencia pendiente de completar",
    hasCar: worker.hasCar ?? false,
    strengths: worker.strengths ?? ["Disponibilidad"],
    weaknesses: worker.weaknesses ?? [],
    workStyle: worker.workStyle ?? "Pendiente de valoración"
  }));
}

function normalizeUrgencies(items: Urgency[]) {
  return items.map((urgency) => ({
    ...urgency,
    status: urgency.status ?? "Pendiente",
    responses: urgency.responses ?? []
  }));
}

function parseHash(): { route: AppRoute; id: string | null } {
  if (typeof window === "undefined") return { route: "login", id: null };
  const [routePart, id] = window.location.hash.replace(/^#\/?/, "").split("/");
  const route = navItems.some((item) => item.route === routePart) ? routePart as AppRoute : "login";
  return { route, id: id ?? null };
}

function formatHash(route: AppRoute, id?: string | null) {
  return route === "login" ? "#/login" : `#/${route}${id ? `/${id}` : ""}`;
}

function useLocalState() {
  const persisted = useMemo(() => readPersistedState(), []);
  const [eventState, setEventState] = useState<EventItem[]>(mergeById(persisted?.eventState, events));
  const [taskState, setTaskState] = useState<Task[]>(persisted?.taskState ?? tasks);
  const [quoteState, setQuoteState] = useState<Quote[]>(persisted?.quoteState ?? quotes);
  const [clientState, setClientState] = useState<Client[]>(persisted?.clientState ?? clients);
  const [workerState, setWorkerState] = useState<Worker[]>(normalizeWorkers(mergeById(persisted?.workerState, workers)));
  const [venueState, setVenueState] = useState<Venue[]>(mergeById(persisted?.venueState, venues));
  const [preferenceState, setPreferenceState] = useState<VenueWorkerPreference[]>(mergeById(persisted?.preferenceState, venueWorkerPreferences));
  const [reportState, setReportState] = useState<ServiceReport[]>(mergeById(persisted?.reportState, serviceReports));
  const [urgencyState, setUrgencyState] = useState<Urgency[]>(normalizeUrgencies(mergeById(persisted?.urgencyState, urgencies)));

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ eventState, taskState, quoteState, clientState, workerState, venueState, preferenceState, reportState, urgencyState }));
  }, [eventState, taskState, quoteState, clientState, workerState, venueState, preferenceState, reportState, urgencyState]);

  return { eventState, setEventState, taskState, setTaskState, quoteState, setQuoteState, clientState, setClientState, workerState, setWorkerState, venueState, setVenueState, preferenceState, setPreferenceState, reportState, setReportState, urgencyState, setUrgencyState };
}

function App() {
  const initialRoute = useMemo(parseHash, []);
  const [route, setRoute] = useState<AppRoute>(initialRoute.route);
  const [selectedId, setSelectedId] = useState<string | null>(initialRoute.id);
  const [query, setQuery] = useState("");
  const [drawer, setDrawer] = useState<DrawerKind>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const username = typeof window !== "undefined" ? window.localStorage.getItem("njevents-current-user") : null;
    return users.find((user) => user.username === username) ?? null;
  });
  const store = useLocalState();

  const openRoute = (next: AppRoute, id?: string) => {
    if (currentUser && !canAccess(currentUser, next)) {
      setToast({ message: "No tienes permiso para acceder a esa sección", id: Date.now() });
      return;
    }
    setRoute(next);
    setSelectedId(id ?? null);
    setMobileNav(false);
    if (window.location.hash !== formatHash(next, id)) {
      window.history.pushState(null, "", formatHash(next, id));
    }
  };

  const notify = (message: string) => {
    setToast({ message, id: Date.now() });
  };

  const handleLogin = (username: string, password: string) => {
    const user = users.find((item) => item.username === username.trim().toLowerCase() && item.password === password);
    if (!user) {
      notify("Credenciales incorrectas");
      return;
    }
    window.localStorage.setItem("njevents-current-user", user.username);
    setCurrentUser(user);
    openRoute(roleRoutes[user.role][0] ?? "dashboard");
  };

  const logout = () => {
    window.localStorage.removeItem("njevents-current-user");
    setCurrentUser(null);
    setQuery("");
    setRoute("login");
    setSelectedId(null);
    window.history.replaceState(null, "", formatHash("login"));
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setRoute(next.route);
      setSelectedId(next.id);
      setMobileNav(false);
    };
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.history.replaceState(null, "", formatHash(route, selectedId));
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [route, selectedId]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (currentUser && !canAccess(currentUser, route)) {
      openRoute(roleRoutes[currentUser.role][0] ?? "dashboard");
    }
  }, [currentUser, route]);

  if (!currentUser || route === "login") {
    return <Login onLogin={handleLogin} />;
  }

  const visibleNavItems = navItems.filter((item) => canAccess(currentUser, item.route));
  const pendingUrgencies = store.urgencyState.filter((urgency) => urgency.status !== "Resuelta" && (urgency.targetRoles.includes(currentUser.role) || internalRoles.includes(currentUser.role))).length;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Cerrar menú"><X size={18} /></button>
        <button className="brand brand-button" onClick={() => openRoute("dashboard")} aria-label="Ir al dashboard">
          <div className="brand-mark">NJ</div>
          <div>
            <strong>NJevents</strong>
            <span>Operations CRM</span>
          </div>
        </button>
        <nav>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.route} className={route === item.route ? "active" : ""} aria-current={route === item.route ? "page" : undefined} onClick={() => openRoute(item.route)}>
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="role-card">
          <ShieldCheck size={18} />
          <div>
            <strong>{currentUser.name}</strong>
            <span>{currentUser.role}</span>
          </div>
          <button className="logout-button" onClick={logout} aria-label="Cerrar sesión"><LogOut size={16} /><span>Cerrar sesión</span></button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMobileNav(true)} aria-label="Abrir menú"><Menu size={20} /></button>
          <GlobalSearch query={query} setQuery={setQuery} store={store} currentUser={currentUser} setRoute={openRoute} />
          {canAccess(currentUser, "crm") && <button className="secondary-button" onClick={() => setDrawer("lead")}><Plus size={16} /> Nuevo lead</button>}
          {canAccess(currentUser, "events") && <button className="primary-button" onClick={() => setDrawer("event")}><Plus size={16} /> Nuevo evento</button>}
          <div className="notification-wrap">
            <button className="icon-button notification-button" aria-label="Notificaciones" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={18} />{pendingUrgencies > 0 && <span className="urgent-dot">{pendingUrgencies}</span>}</button>
            {notificationsOpen && <NotificationsPanel store={store} currentUser={currentUser} setRoute={openRoute} />}
          </div>
        </header>

        <section className="content">
          <Router
            route={route}
            selectedId={selectedId}
            setRoute={openRoute}
            query={query}
            drawer={drawer}
            setDrawer={setDrawer}
            notify={notify}
            currentUser={currentUser}
            {...store}
          />
        </section>
      </main>

      {drawer && <EntityDrawer kind={drawer} onClose={() => setDrawer(null)} store={store} notify={notify} setRoute={openRoute} />}
      {toast && <div className="toast"><Sparkles size={16} /> {toast.message}</div>}
    </div>
  );
}

function Router(props: {
  route: AppRoute;
  selectedId: string | null;
  setRoute: (route: AppRoute, id?: string) => void;
  query: string;
  drawer: string | null;
  setDrawer: (drawer: DrawerKind) => void;
  notify: (message: string) => void;
  eventState: EventItem[];
  setEventState: React.Dispatch<React.SetStateAction<EventItem[]>>;
  taskState: Task[];
  setTaskState: React.Dispatch<React.SetStateAction<Task[]>>;
  quoteState: Quote[];
  setQuoteState: React.Dispatch<React.SetStateAction<Quote[]>>;
  clientState: Client[];
  setClientState: React.Dispatch<React.SetStateAction<Client[]>>;
  workerState: Worker[];
  setWorkerState: React.Dispatch<React.SetStateAction<Worker[]>>;
  venueState: Venue[];
  setVenueState: React.Dispatch<React.SetStateAction<Venue[]>>;
  preferenceState: VenueWorkerPreference[];
  setPreferenceState: React.Dispatch<React.SetStateAction<VenueWorkerPreference[]>>;
  reportState: ServiceReport[];
  setReportState: React.Dispatch<React.SetStateAction<ServiceReport[]>>;
  urgencyState: Urgency[];
  setUrgencyState: React.Dispatch<React.SetStateAction<Urgency[]>>;
  currentUser: User;
}) {
  const common = { setRoute: props.setRoute, query: props.query };
  if (props.route === "dashboard") return <Dashboard {...props} />;
  if (props.route === "crm" && props.selectedId) return <ClientDetail id={props.selectedId} {...props} />;
  if (props.route === "crm") return <CrmPage {...props} {...common} />;
  if (props.route === "events" && props.selectedId) return <EventDetail id={props.selectedId} {...props} />;
  if (props.route === "events") return <EventsPage {...props} {...common} />;
  if (props.route === "calendar") return <CalendarPage eventState={props.eventState} clientState={props.clientState} setRoute={props.setRoute} />;
  if (props.route === "quotes" && props.selectedId) return <QuoteDetail id={props.selectedId} {...props} />;
  if (props.route === "quotes") return <QuotesPage {...props} {...common} />;
  if (props.route === "services") return <ServicesPage reportState={props.reportState} eventState={props.eventState} venueState={props.venueState} workerState={props.workerState} />;
  if (props.route === "workers" && props.selectedId) return <WorkerDetail id={props.selectedId} {...props} />;
  if (props.route === "workers") return <WorkersPage {...props} {...common} />;
  if (props.route === "providers") return <ProvidersPage eventState={props.eventState} />;
  if (props.route === "tasks") return <TasksPage taskState={props.taskState} eventState={props.eventState} setTaskState={props.setTaskState} setRoute={props.setRoute} notify={props.notify} />;
  if (props.route === "urgencies") return <UrgenciesPage {...props} />;
  if (props.route === "documents") return <DocumentsPage eventState={props.eventState} clientState={props.clientState} workerState={props.workerState} />;
  if (props.route === "reports") return <ReportsPage reportState={props.reportState} eventState={props.eventState} venueState={props.venueState} workerState={props.workerState} currentUser={props.currentUser} />;
  return <SettingsPage notify={props.notify} />;
}

function Login({ onLogin }: { onLogin: (username: string, password: string) => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  return (
    <div className="login-page">
      <form className="login-panel" onSubmit={(event) => { event.preventDefault(); onLogin(username, password); }}>
        <div className="brand large"><div className="brand-mark">NJ</div><div><strong>NJevents</strong><span>CRM interno</span></div></div>
        <h1>Operativa integral para eventos premium</h1>
        <p>Centraliza leads, presupuestos, producción, equipo, proveedores y seguimiento en una única herramienta.</p>
        <p className="login-tagline">«No hay una segunda oportunidad de causar una primera buena impresión.»</p>
        <div className="login-fields">
          <label>Usuario<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></label>
          <label>Contraseña<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" /></label>
        </div>
        <div className="credential-hints">
          <span>admin/admin</span><span>direccion/direccion</span><span>gestion/gestion</span><span>finanzas/finanzas</span><span>camarero/camarero</span>
        </div>
        <button className="primary-button full" type="submit">Entrar al CRM <ChevronRight size={17} /></button>
      </form>
      <div className="login-visual">
        <div className="event-card floating"><span>Evento listo para producción</span><strong>Boda premium Finca La Vega</strong><small>Equipo 92% asignado</small></div>
        <div className="event-card floating alt"><span>Alerta operativa</span><strong>Festival Costa Sur</strong><small>Faltan 4 camareros</small></div>
      </div>
    </div>
  );
}

function GlobalSearch({ query, setQuery, store, currentUser, setRoute }: { query: string; setQuery: (query: string) => void; store: AppStore; currentUser: User; setRoute: (route: AppRoute, id?: string) => void }) {
  const [open, setOpen] = useState(false);
  const results = useMemo(() => buildSearchResults(query, store, currentUser), [query, store, currentUser]);
  return (
    <div className="global-search-wrap">
      <div className="global-search">
        <Search size={18} />
        <input value={query} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} placeholder="Buscar camareros, locales, eventos, servicios, informes o urgencias..." />
      </div>
      {open && query.trim().length > 1 && (
        <div className="search-results">
          {results.length === 0 ? <div className="empty-result">Sin resultados clasificados</div> : results.slice(0, 10).map((result) => (
            <button key={`${result.category}-${result.id}`} onClick={() => { setRoute(result.route, result.entityId); setOpen(false); }}>
              <strong>{result.title}</strong>
              <span>{result.category}</span>
              <small>{result.meta}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationsPanel({ store, currentUser, setRoute }: { store: AppStore; currentUser: User; setRoute: (route: AppRoute, id?: string) => void }) {
  const alerts = getOperationalAlerts(store, currentUser);
  return (
    <div className="notifications-panel">
      <strong>Alertas operativas</strong>
      {alerts.slice(0, 6).map((alert) => (
        <button key={alert.id} onClick={() => alert.route && setRoute(alert.route, alert.entityId)}>
          <AlertTriangle size={15} />
          <span>{alert.message}<small>{alert.priority}</small></span>
        </button>
      ))}
    </div>
  );
}

function PageTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return <div className="page-title"><div><span>{eyebrow}</span><h1>{title}</h1></div>{action}</div>;
}

function StatusBadge({ label }: { label: string }) {
  return <span className={`badge ${statusTone[label] ?? "muted"}`}>{label}</span>;
}

function PriorityBadge({ label }: { label: string }) {
  return <span className={`priority ${label.toLowerCase()}`}>{label}</span>;
}

function KpiCard({ label, value, hint, tone = "default", icon: Icon }: { label: string; value: string; hint: string; tone?: string; icon: React.ElementType }) {
  return <article className={`kpi-card ${tone}`}><div><span>{label}</span><strong>{value}</strong><small>{hint}</small></div><Icon size={22} /></article>;
}

function Dashboard(props: AppStore & { currentUser: User; setRoute: (route: AppRoute, id?: string) => void; setDrawer: (drawer: DrawerKind) => void }) {
  const openTasks = props.taskState.filter((task) => task.status !== "Completada");
  const nextEvents = props.eventState.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const alerts = getOperationalAlerts(props, props.currentUser);
  if (props.currentUser.role === "Camarero") {
    const myEvents = props.eventState.filter((event) => event.workerIds.includes(props.currentUser.workerId ?? ""));
    const myUrgencies = props.urgencyState.filter((urgency) => urgency.targetRoles.includes("Camarero") && urgency.status !== "Resuelta");
    return (
      <>
        <PageTitle eyebrow="Panel personal" title="Mis servicios y urgencias" />
        <div className="kpi-grid compact">
          <KpiCard label="Servicios asignados" value={String(myEvents.length)} hint="Eventos donde participas" icon={CalendarDays} />
          <KpiCard label="Urgencias pendientes" value={String(myUrgencies.filter((urgency) => urgency.status === "Pendiente").length)} hint="Avisos prioritarios" tone="danger" icon={AlertTriangle} />
          <KpiCard label="Tareas abiertas" value={String(openTasks.length)} hint="Operativa visible" icon={ListChecks} />
        </div>
        <div className="dashboard-grid">
          <section className="panel wide"><PanelHeader title="Mis próximos servicios" /><DataTable columns={["Servicio", "Fecha", "Local", "Horario", "Estado"]} rows={myEvents.map((event) => [event.name, event.date, venueName(event.venueId, props.venueState), `${event.startTime}-${event.endTime}`, <StatusBadge label={event.status} />])} /></section>
          <section className="panel"><PanelHeader title="Urgencias para camareros" /><div className="urgency-list">{myUrgencies.map((urgency) => <article className="urgency-card pending" key={urgency.id}><strong>{urgency.type}</strong><p>{urgency.message}</p><small>{venueName(urgency.venueId, props.venueState)}</small></article>)}</div></section>
        </div>
      </>
    );
  }
  return (
    <>
      <PageTitle eyebrow="Centro de mando" title="Dashboard operativo" action={<button className="primary-button" onClick={() => props.setDrawer("event")}><Plus size={16} /> Crear nuevo evento</button>} />
      <div className="kpi-grid">
        <KpiCard label="Eventos este mes" value={String(props.eventState.filter((event) => event.date.startsWith("2026-06")).length)} hint="Calculado desde calendario" icon={CalendarDays} />
        <KpiCard label="Leads abiertos" value={String(props.clientState.filter((c) => c.kind === "lead" && !["Perdido", "Archivado"].includes(c.status)).length)} hint="Con próxima acción pendiente" tone="gold" icon={Users} />
        <KpiCard label="Presupuestos pendientes" value={String(props.quoteState.filter((q) => ["Enviado", "Visto", "Borrador"].includes(q.status)).length)} hint={money(props.quoteState.filter((q) => ["Enviado", "Visto", "Borrador"].includes(q.status)).reduce((sum, quote) => sum + quote.total, 0))} icon={WalletCards} />
        <KpiCard label="Ingresos estimados" value={money(props.eventState.reduce((sum, event) => sum + event.budget, 0))} hint="pipeline confirmado y probable" tone="dark" icon={Euro} />
        <KpiCard label="Eventos con alertas" value={String(alerts.length)} hint={`${alerts.filter((alert) => alert.priority === "Alta").length} urgentes`} tone="danger" icon={AlertTriangle} />
        <KpiCard label="Trabajadores activos" value={String(props.workerState.filter((w) => w.status !== "Inactivo").length)} hint={`${props.workerState.filter((w) => w.status === "Disponible" || w.status === "Preferente").length} disponibles`} icon={UserRound} />
      </div>

      <div className="dashboard-grid">
        <section className="panel wide">
          <PanelHeader title="Próximos eventos" action="Ver calendario" onAction={() => props.setRoute("calendar")} />
          <DataTable
            columns={["Evento", "Fecha", "Cliente", "Estado", "Equipo", "Valor"]}
            rows={nextEvents.map((event) => [
              <button className="link-button" onClick={() => props.setRoute("events", event.id)}>{event.name}</button>,
              event.date,
              clientName(event.clientId, props.clientState),
              <StatusBadge label={event.status} />,
              `${event.workerIds.length}/${event.requiredWorkers}`,
              money(event.budget)
            ])}
          />
        </section>
        <section className="panel">
          <PanelHeader title="Alertas críticas" />
          <div className="alert-list">{alerts.slice(0, 6).map((alert) => <button className="alert-item" key={alert.id} onClick={() => alert.route && props.setRoute(alert.route, alert.entityId)}><AlertTriangle size={16} /> {alert.message}</button>)}</div>
        </section>
        <section className="panel">
          <PanelHeader title="Tareas urgentes" />
          <div className="task-list">{openTasks.slice(0, 6).map((task) => <TaskRow key={task.id} task={task} onToggle={() => props.setTaskState((items) => items.map((item) => item.id === task.id ? { ...item, status: "Completada" } : item))} />)}</div>
        </section>
        <section className="panel">
          <PanelHeader title="Servicios más solicitados" />
          <BarList items={[["Barra libre", 84], ["DJ + sonido", 72], ["Camareros", 68], ["Fotomatón 360", 44], ["Catering", 38]]} />
        </section>
        <section className="panel">
          <PanelHeader title="Actividad reciente" />
          <Timeline items={activity.slice(0, 7).map((item) => ({ title: item.title, meta: `${item.actor} · ${item.date}` }))} />
        </section>
      </div>
    </>
  );
}

function CrmPage(props: { clientState: Client[]; setRoute: (route: AppRoute, id?: string) => void; query: string; setDrawer: (drawer: DrawerKind) => void }) {
  const [status, setStatus] = useState("Todos");
  const filtered = props.clientState.filter((client) => (status === "Todos" || client.status === status) && matches(client.name + client.contactName + client.email, props.query));
  return (
    <>
      <PageTitle eyebrow="CRM comercial" title="Leads y clientes" action={<button className="primary-button" onClick={() => props.setDrawer("lead")}><Plus size={16} /> Crear nuevo lead</button>} />
      <FilterBar value={status} onChange={setStatus} options={["Todos", "Nuevo", "Contactado", "En presupuesto", "Presupuesto enviado", "Negociación", "Confirmado", "Perdido"]} />
      <DataTable columns={["Cliente", "Tipo", "Estado", "Origen", "Evento", "Valor", "Próxima acción", "Responsable"]} rows={filtered.map((client) => [
        <button className="link-button" onClick={() => props.setRoute("crm", client.id)}>{client.name}<small>{client.contactName}</small></button>,
        client.type,
        <StatusBadge label={client.status} />,
        client.source,
        client.eventType,
        money(client.estimatedValue),
        client.nextActionAt,
        userName(client.ownerId)
      ])} />
    </>
  );
}

function ClientDetail(props: AppStore & { id: string; setRoute: (route: AppRoute, id?: string) => void; notify: (message: string) => void }) {
  const client = props.clientState.find((item) => item.id === props.id) ?? props.clientState[0];
  const clientEvents = props.eventState.filter((event) => event.clientId === client.id);
  const convertLead = () => {
    props.setClientState((items) => items.map((item) => item.id === client.id ? { ...item, kind: "client", status: "Confirmado" } : item));
    props.notify(`${client.name} convertido en cliente`);
  };
  return (
    <>
      <PageTitle eyebrow="Ficha CRM" title={client.name} action={<button className="secondary-button" onClick={() => props.setRoute("crm")}>Volver al listado</button>} />
      <div className="detail-grid">
        <section className="panel">
          <PanelHeader title="Datos principales" />
          <DetailList items={[["Contacto", client.contactName], ["Email", client.email], ["Teléfono", client.phone], ["Origen", client.source], ["Estado", <StatusBadge label={client.status} />], ["Valor estimado", money(client.estimatedValue)], ["Último contacto", client.lastContactAt], ["Próxima acción", client.nextActionAt]]} />
          <button className="primary-button full" onClick={convertLead} disabled={client.kind === "client"}>{client.kind === "client" ? "Cliente activo" : "Convertir lead en cliente"}</button>
        </section>
        <section className="panel wide">
          <PanelHeader title="Eventos asociados" />
          <DataTable columns={["Evento", "Fecha", "Estado", "Servicios", "Valor"]} rows={clientEvents.map((event) => [
            <button className="link-button" onClick={() => props.setRoute("events", event.id)}>{event.name}</button>,
            event.date,
            <StatusBadge label={event.status} />,
            event.serviceIds.map(serviceName).join(", "),
            money(event.budget)
          ])} />
        </section>
        <section className="panel wide">
          <PanelHeader title="Timeline de actividad" />
          <Timeline items={activity.filter((item) => item.entityId === client.id).slice(0, 8).map((item) => ({ title: item.title, meta: `${item.actor} · ${item.date}` }))} />
        </section>
      </div>
    </>
  );
}

function EventsPage(props: { eventState: EventItem[]; clientState: Client[]; setRoute: (route: AppRoute, id?: string) => void; query: string; setDrawer: (drawer: DrawerKind) => void; setEventState: React.Dispatch<React.SetStateAction<EventItem[]>> }) {
  const [view, setView] = useState<"table" | "kanban">("table");
  const filtered = props.eventState.filter((event) => matches(event.name + event.location + clientName(event.clientId, props.clientState), props.query));
  return (
    <>
      <PageTitle eyebrow="Producción" title="Gestión de eventos" action={<button className="primary-button" onClick={() => props.setDrawer("event")}><Plus size={16} /> Nuevo evento</button>} />
      <div className="tabs"><button className={view === "table" ? "active" : ""} onClick={() => setView("table")}>Tabla</button><button className={view === "kanban" ? "active" : ""} onClick={() => setView("kanban")}>Kanban</button></div>
      {view === "table" ? (
        <DataTable columns={["Evento", "Tipo", "Fecha", "Estado", "Equipo", "Responsable", "Presupuesto"]} rows={filtered.map((event) => [
          <button className="link-button" onClick={() => props.setRoute("events", event.id)}>{event.name}<small>{event.location}</small></button>,
          event.type,
          `${event.date} · ${event.startTime}`,
          <StatusBadge label={event.status} />,
          `${event.workerIds.length}/${event.requiredWorkers}`,
          userName(event.ownerId),
          money(event.budget)
        ])} />
      ) : <KanbanBoard events={filtered} clients={props.clientState} setRoute={props.setRoute} />}
    </>
  );
}

function EventDetail(props: AppStore & { id: string; setRoute: (route: AppRoute, id?: string) => void; notify: (message: string) => void }) {
  const event = props.eventState.find((item) => item.id === props.id) ?? props.eventState[0];
  const eventTasks = props.taskState.filter((task) => task.eventId === event.id);
  const assignedWorkers = props.workerState.filter((worker) => event.workerIds.includes(worker.id));
  const missingWorkers = Math.max(event.requiredWorkers - event.workerIds.length, 0);
  const openTasks = eventTasks.filter((task) => task.status !== "Completada").length;
  const pendingProviders = providers.filter((provider) => event.providerIds.includes(provider.id) && provider.status === "Pendiente").length;
  const readiness = missingWorkers === 0 && openTasks === 0 && pendingProviders === 0;
  const venuePreferences = props.preferenceState.filter((preference) => preference.venueId === event.venueId);
  const suggestedWorkers = getSuggestedWorkers(event, props).slice(0, 8);
  const markReady = () => {
    if (!readiness) {
      props.notify(`No se puede marcar listo: faltan ${missingWorkers} trabajadores, ${openTasks} tareas y ${pendingProviders} proveedores`);
      return;
    }
    props.setEventState((items) => items.map((item) => item.id === event.id ? { ...item, status: "Listo para ejecutar", updatedAt: new Date().toISOString().slice(0, 10) } : item));
    props.notify(`${event.name} listo para ejecutar`);
  };
  const addWorker = (worker: Worker) => {
    if (event.workerIds.includes(worker.id)) return;
    props.setEventState((items) => items.map((item) => item.id === event.id ? { ...item, workerIds: [...item.workerIds, worker.id], updatedAt: new Date().toISOString().slice(0, 10) } : item));
    props.setWorkerState((items) => items.map((item) => item.id === worker.id ? { ...item, status: "Ocupado" } : item));
    props.notify(`${worker.name} asignado a ${event.name}`);
  };
  const removeWorker = (worker: Worker) => {
    props.setEventState((items) => items.map((item) => item.id === event.id ? { ...item, workerIds: item.workerIds.filter((id) => id !== worker.id), updatedAt: new Date().toISOString().slice(0, 10) } : item));
    const hasOtherActiveEvent = props.eventState.some((item) => item.id !== event.id && item.workerIds.includes(worker.id) && !["Finalizado", "Facturado", "Cancelado"].includes(item.status));
    props.setWorkerState((items) => items.map((item) => item.id === worker.id ? { ...item, status: hasOtherActiveEvent ? "Ocupado" : "Disponible" } : item));
    props.notify(`${worker.name} quitado de ${event.name}`);
  };
  const substituteWorker = (oldWorker: Worker) => {
    const substitute = suggestedWorkers.find((worker) => worker.id !== oldWorker.id);
    if (!substitute) {
      props.notify("No hay sustitutos recomendados para este evento");
      return;
    }
    props.setEventState((items) => items.map((item) => item.id === event.id ? { ...item, workerIds: item.workerIds.filter((id) => id !== oldWorker.id).concat(substitute.id), updatedAt: new Date().toISOString().slice(0, 10) } : item));
    const hasOtherActiveEvent = props.eventState.some((item) => item.id !== event.id && item.workerIds.includes(oldWorker.id) && !["Finalizado", "Facturado", "Cancelado"].includes(item.status));
    props.setWorkerState((items) => items.map((item) => item.id === oldWorker.id ? { ...item, status: hasOtherActiveEvent ? "Ocupado" : "Disponible" } : item.id === substitute.id ? { ...item, status: "Ocupado" } : item));
    props.notify(`${oldWorker.name} sustituido por ${substitute.name}`);
  };
  const assignWorker = () => {
    const recommended = suggestedWorkers[0];
    if (!recommended) {
      props.notify("No hay trabajadores disponibles para asignar");
      return;
    }
    addWorker(recommended);
  };
  return (
    <>
      <PageTitle eyebrow="Detalle de evento" title={event.name} action={<button className="secondary-button" onClick={() => props.setRoute("events")}>Volver a eventos</button>} />
      <div className="detail-grid">
        <section className="panel">
          <PanelHeader title="Resumen operativo" />
          <DetailList items={[["Cliente", clientName(event.clientId, props.clientState)], ["Local", venueName(event.venueId, props.venueState)], ["Fecha", `${event.date} · ${event.startTime}-${event.endTime}`], ["Ubicación", event.location], ["Asistentes", String(event.guestCount)], ["Estado", <StatusBadge label={event.status} />], ["Responsable", userName(event.ownerId)], ["Valor", money(event.budget)], ["Readiness", readiness ? "Sin bloqueos" : `${missingWorkers} equipo · ${openTasks} tareas · ${pendingProviders} proveedores`]]} />
          <div className="button-row">
            <button className="primary-button" onClick={markReady}>Marcar listo</button>
            <button className="secondary-button" onClick={assignWorker}>Asignar personal</button>
          </div>
        </section>
        <section className="panel wide">
          <PanelHeader title="Servicios contratados" />
          <div className="chip-list">{event.serviceIds.map((id) => <span className="service-chip" key={id}>{serviceName(id)}</span>)}</div>
          <p className="notes">{event.notes}</p>
        </section>
        <section className="panel wide">
          <PanelHeader title="Camareros confirmados" />
          <div className="worker-management-list">{assignedWorkers.map((worker) => {
            const occupancy = getWorkerOccupancy(worker, props.eventState, props.venueState);
            const fit = getWorkerVenueFit(worker, event.venueId, props);
            return (
              <article className="worker-management-card" key={worker.id}>
                <Avatar name={worker.name} />
                <div>
                  <strong>{worker.name}</strong>
                  <small>{worker.primaryRole} · Puntuación {workerScore(worker)}/10</small>
                  <button className="inline-link" onClick={() => occupancy.eventId && props.setRoute("events", occupancy.eventId)} disabled={!occupancy.eventId}>{occupancy.eventId ? occupancy.label : occupancy.shortLabel}</button>
                  <small>{fit.label}{fit.incidents > 0 ? ` · ${fit.incidents} incidencias` : ""}</small>
                </div>
                <div className="button-row compact-actions">
                  <button className="mini-button" onClick={() => props.setRoute("workers", worker.id)}>Ver fichero</button>
                  <button className="mini-button" onClick={() => removeWorker(worker)}>Quitar</button>
                  <button className="mini-button" onClick={() => substituteWorker(worker)}>Sustituir</button>
                </div>
              </article>
            );
          })}</div>
        </section>
        <section className="panel wide">
          <PanelHeader title="Sugerencias para este local/evento" />
          <div className="suggestion-list">{suggestedWorkers.map((worker) => {
            const occupancy = getWorkerOccupancy(worker, props.eventState, props.venueState);
            const fit = getWorkerVenueFit(worker, event.venueId, props);
            const score = getRecommendationScore(worker, event.venueId, props);
            return (
              <article className={fit.blocked ? "suggestion-card blocked" : "suggestion-card"} key={worker.id}>
                <div>
                  <strong>{worker.name}</strong>
                  <span className="score-pill">{score}/10</span>
                </div>
                <small>{occupancy.label}</small>
                <small>{fit.label}{fit.incidents > 0 ? ` · ${fit.incidents} incidencias` : ""}</small>
                <div className="button-row">
                  <button className="mini-button" onClick={() => props.setRoute("workers", worker.id)}>Ver fichero</button>
                  <button className="mini-button" onClick={() => addWorker(worker)} disabled={occupancy.busy || fit.blocked}>Añadir</button>
                </div>
              </article>
            );
          })}</div>
        </section>
        <section className="panel">
          <PanelHeader title="Preferencias del local" />
          <div className="task-list">{venuePreferences.map((preference) => <div className="provider-row" key={preference.id}><strong>{workerName(preference.workerId, props.workerState)}</strong><small>{preference.reason}</small><StatusBadge label={preference.type} /></div>)}</div>
        </section>
        <section className="panel">
          <PanelHeader title="Proveedores" />
          <div className="people-list">{providers.filter((provider) => event.providerIds.includes(provider.id)).map((provider) => <div key={provider.id} className="provider-row"><strong>{provider.name}</strong><small>{provider.category} · {provider.city}</small><StatusBadge label={provider.status} /></div>)}</div>
        </section>
        <section className="panel wide">
          <PanelHeader title="Checklist de producción" />
          <div className="task-list">{eventTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={() => props.setTaskState((items) => items.map((item) => item.id === task.id ? { ...item, status: item.status === "Completada" ? "Pendiente" : "Completada" } : item))} />)}</div>
        </section>
        <section className="panel wide">
          <PanelHeader title="Documentos y timeline" />
          <div className="split">
            <div>{documents.filter((doc) => doc.eventId === event.id).map((doc) => <div className="document-row" key={doc.id}><FileText size={16} /><span>{doc.name}<small>{doc.type}</small></span><StatusBadge label={doc.status} /></div>)}</div>
            <Timeline items={activity.filter((item) => item.entityId === event.id).slice(0, 6).map((item) => ({ title: item.title, meta: `${item.actor} · ${item.date}` }))} />
          </div>
        </section>
      </div>
    </>
  );
}

function CalendarPage({ eventState, clientState, setRoute }: { eventState: EventItem[]; clientState: Client[]; setRoute: (route: AppRoute, id?: string) => void }) {
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(2026, 5, 13 + index);
    return date.toISOString().slice(0, 10);
  });
  return (
    <>
      <PageTitle eyebrow="Planificación" title="Calendario operativo" />
      <div className="calendar-grid">{days.map((day) => {
        const dayEvents = eventState.filter((event) => event.date === day);
        return <div className="calendar-day" key={day}><strong>{new Date(day).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })}</strong>{dayEvents.length === 0 ? <span className="empty-mini">Sin eventos</span> : dayEvents.map((event) => <button key={event.id} onClick={() => setRoute("events", event.id)}><StatusBadge label={event.status} />{event.name}<small>{clientName(event.clientId, clientState)} · {userName(event.ownerId)}</small></button>)}</div>;
      })}</div>
    </>
  );
}

function ServicesPage({ reportState, eventState, venueState, workerState }: { reportState: ServiceReport[]; eventState: EventItem[]; venueState: Venue[]; workerState: Worker[] }) {
  const venueRows = venueState.map((venue) => [
    <span className="strong-cell">{venue.name}</span>,
    venue.city,
    venue.preferredWorkerIds.map((id) => workerName(id, workerState)).join(", "),
    venue.blockedWorkerIds.map((id) => workerName(id, workerState)).join(", ") || "Sin incompatibilidades",
    reportState.filter((report) => report.venueId === venue.id).length,
    venue.notes
  ]);
  return (
    <>
      <PageTitle eyebrow="Catálogo" title="Servicios NJevents" />
      <div className="card-grid">{services.map((service) => <article className="service-card" key={service.id}><div><strong>{service.name}</strong><StatusBadge label={service.active ? "Confirmado" : "Archivado"} /></div><span>{service.category}</span><p>{service.description}</p><DetailList items={[["Precio base", money(service.basePrice)], ["Unidad", service.unit], ["Margen", `${service.margin}%`], ["Recursos", service.resources.join(", ")]]} compact /></article>)}</div>
      <section className="panel top-gap">
        <PanelHeader title="Locales y preferencias de camareros" />
        <DataTable columns={["Local", "Ciudad", "Camareros preferidos", "No recomendados", "Informes", "Observaciones"]} rows={venueRows} />
      </section>
    </>
  );
}

function QuotesPage(props: { quoteState: Quote[]; eventState: EventItem[]; clientState: Client[]; setRoute: (route: AppRoute, id?: string) => void; setQuoteState: React.Dispatch<React.SetStateAction<Quote[]>>; setDrawer: (drawer: DrawerKind) => void; notify: (message: string) => void }) {
  const advanceQuote = (quote: Quote) => {
    const flow = ["Borrador", "Enviado", "Visto", "Aceptado"];
    const next = flow[Math.min(flow.indexOf(quote.status) + 1, flow.length - 1)] ?? "Enviado";
    props.setQuoteState((items) => items.map((item) => item.id === quote.id ? { ...item, status: next } : item));
    props.notify(`Presupuesto ${quote.id} cambiado a ${next}`);
  };
  return (
    <>
      <PageTitle eyebrow="Propuestas" title="Presupuestos" action={<button className="primary-button" onClick={() => props.setDrawer("quote")}><Plus size={16} /> Crear presupuesto</button>} />
      <DataTable columns={["Presupuesto", "Cliente", "Evento", "Estado", "Validez", "Total", "Acción"]} rows={props.quoteState.map((quote) => [
        <button className="link-button" onClick={() => props.setRoute("quotes", quote.id)}>Versión {quote.version}<small>{quote.id}</small></button>,
        clientName(quote.clientId, props.clientState),
        eventName(quote.eventId, props.eventState),
        <StatusBadge label={quote.status} />,
        quote.validUntil,
        money(quote.total),
        <button className="mini-button" onClick={() => advanceQuote(quote)}>{quote.status === "Aceptado" ? "Aceptado" : "Avanzar estado"}</button>
      ])} />
    </>
  );
}

function QuoteDetail(props: AppStore & { id: string; setRoute: (route: AppRoute, id?: string) => void }) {
  const quote = props.quoteState.find((item) => item.id === props.id) ?? props.quoteState[0];
  return (
    <>
      <PageTitle eyebrow="Detalle económico" title={`Presupuesto ${quote.id}`} action={<button className="secondary-button" onClick={() => props.setRoute("quotes")}>Volver</button>} />
      <div className="detail-grid">
        <section className="panel">
          <PanelHeader title="Resumen financiero" />
          <DetailList items={[["Cliente", clientName(quote.clientId, props.clientState)], ["Evento", eventName(quote.eventId, props.eventState)], ["Estado", <StatusBadge label={quote.status} />], ["Versión", String(quote.version)], ["Validez", quote.validUntil], ["Subtotal", money(quote.subtotal)], ["Descuento", money(quote.discount)], ["IVA", money(quote.tax)], ["Total", money(quote.total)]]} />
        </section>
        <section className="panel wide">
          <PanelHeader title="Servicios incluidos" />
          <DataTable columns={["Servicio", "Cantidad", "Precio unitario", "Total"]} rows={quote.lines.map((line) => [serviceName(line.serviceId), String(line.quantity), money(line.unitPrice), money(line.quantity * line.unitPrice)])} />
          <p className="notes">{quote.notes}</p>
        </section>
      </div>
    </>
  );
}

function WorkersPage(props: { workerState: Worker[]; eventState: EventItem[]; venueState: Venue[]; currentUser: User; setRoute: (route: AppRoute, id?: string) => void; query: string; setDrawer: (drawer: DrawerKind) => void }) {
  const [role, setRole] = useState("Todos");
  const visibleWorkers = props.currentUser.role === "Camarero" ? props.workerState.filter((worker) => worker.id === props.currentUser.workerId) : props.workerState;
  const roles = ["Todos", ...Array.from(new Set(visibleWorkers.map((worker) => worker.primaryRole)))];
  const filtered = visibleWorkers.filter((worker) => (role === "Todos" || worker.primaryRole === role) && matches(worker.name + worker.city + worker.primaryRole, props.query));
  const canSeeInternal = canSeeInternalWorkerData(props.currentUser);
  return (
    <>
      <PageTitle eyebrow="Equipo" title={props.currentUser.role === "Camarero" ? "Mi ficha y servicios" : "Trabajadores y disponibilidad"} action={canSeeInternal ? <button className="primary-button" onClick={() => props.setDrawer("worker")}><Plus size={16} /> Alta trabajador</button> : null} />
      <FilterBar value={role} onChange={setRole} options={roles} />
      <DataTable columns={canSeeInternal ? ["Trabajador", "Rol", "Ciudad", "Estado operativo", "Disponibilidad", "Tarifa", "Docs", "Puntuación"] : ["Trabajador", "Rol", "Ciudad", "Estado operativo", "Disponibilidad"]} rows={filtered.map((worker) => {
        const occupancy = getWorkerOccupancy(worker, props.eventState, props.venueState);
        const occupancyNode = occupancy.eventId ? <button className="link-button" onClick={() => props.setRoute("events", occupancy.eventId)}>{occupancy.shortLabel}<small>{occupancy.label.replace(occupancy.shortLabel, "").replace(/[()]/g, "")}</small></button> : <StatusBadge label={occupancy.shortLabel} />;
        return canSeeInternal ? [
        <button className="link-button" onClick={() => props.setRoute("workers", worker.id)}>{worker.name}<small>{worker.email}</small></button>,
        worker.primaryRole,
        worker.city,
        occupancyNode,
        worker.availability,
        `${worker.hourlyRate} €/h`,
        worker.documentsStatus,
        `${workerScore(worker)}/10`
      ] : [
        <button className="link-button" onClick={() => props.setRoute("workers", worker.id)}>{worker.name}<small>{worker.email}</small></button>,
        worker.primaryRole,
        worker.city,
        occupancyNode,
        worker.availability
      ];
      })} />
    </>
  );
}

function WorkerDetail(props: AppStore & { id: string; currentUser: User; setRoute: (route: AppRoute, id?: string) => void }) {
  const worker = props.workerState.find((item) => item.id === props.id) ?? props.workerState[0];
  if (props.currentUser.role === "Camarero" && worker.id !== props.currentUser.workerId) {
    return <section className="panel"><PanelHeader title="Acceso restringido" /><p className="notes">Tu rol solo permite consultar tu propia ficha y tus avisos operativos.</p></section>;
  }
  const canSeeInternal = canSeeInternalWorkerData(props.currentUser);
  const assigned = props.eventState.filter((event) => event.workerIds.includes(worker.id));
  const workerReports = props.reportState.filter((report) => report.workerEntries.some((entry) => entry.workerId === worker.id));
  const workerEntries = workerReports.flatMap((report) => report.workerEntries.filter((entry) => entry.workerId === worker.id).map((entry) => ({ report, entry })));
  const preferences = props.preferenceState.filter((preference) => preference.workerId === worker.id);
  const workedVenueIds = Array.from(new Set([...assigned.map((event) => event.venueId).filter(Boolean), ...workerReports.map((report) => report.venueId)])) as string[];
  const occupancy = getWorkerOccupancy(worker, props.eventState, props.venueState);
  return (
    <>
      <PageTitle eyebrow="Perfil de trabajador" title={worker.name} action={<button className="secondary-button" onClick={() => props.setRoute("workers")}>Volver</button>} />
      <div className="detail-grid">
        <section className="panel"><PanelHeader title="Datos generales" /><DetailList items={[["Email", worker.email], ["Teléfono", worker.phone], ["Ciudad", worker.city], ["Rol principal", worker.primaryRole], ["Roles secundarios", worker.secondaryRoles.join(", ")], ["Estado", <StatusBadge label={worker.status} />], ["Estado operativo", occupancy.eventId ? <button className="link-button" onClick={() => props.setRoute("events", occupancy.eventId)}>{occupancy.label}</button> : occupancy.label], ["Disponibilidad", worker.availability], ["Coche", worker.hasCar ? "Sí" : "No"], ...(canSeeInternal ? [["Tarifa", `${worker.hourlyRate} €/h`] as [string, React.ReactNode], ["Documentación", worker.documentsStatus] as [string, React.ReactNode], ["Puntuación interna", `${workerScore(worker)}/10`] as [string, React.ReactNode]] : [])]} /></section>
        <section className="panel"><PanelHeader title="Experiencia y forma de trabajar" /><DetailList items={[["Experiencia", worker.experience], ["Estilo", worker.workStyle], ["Puntos fuertes", worker.strengths.join(", ")], ...(canSeeInternal ? [["Puntos débiles", worker.weaknesses.join(", ")] as [string, React.ReactNode], ["Observaciones internas", worker.notes] as [string, React.ReactNode]] : [])]} /></section>
        <section className="panel wide"><PanelHeader title="Trabajos realizados" /><DataTable columns={["Servicio", "Local", "Fecha", "Horario", "Estado"]} rows={assigned.map((event) => [<button className="link-button" onClick={() => props.setRoute("events", event.id)}>{event.name}</button>, venueName(event.venueId, props.venueState), event.date, `${event.startTime}-${event.endTime}`, <StatusBadge label={event.status} />])} /></section>
        {canSeeInternal && <section className="panel wide"><PanelHeader title="Informes, incidencias y calificaciones" /><DataTable columns={["Servicio", "Local", "Horario", "Rating", "Incidencias", "Comentarios internos"]} rows={workerEntries.map(({ report, entry }) => [eventName(report.eventId, props.eventState), venueName(report.venueId, props.venueState), `${entry.startTime}-${entry.endTime}`, `${entry.rating}/5`, entry.incidents.join(", ") || "Sin incidencias", entry.internalComments])} /></section>}
        <section className="panel"><PanelHeader title="Locales donde ha trabajado" /><div className="chip-list">{workedVenueIds.map((id) => <span className="service-chip" key={id}>{venueName(id, props.venueState)}</span>)}</div></section>
        {canSeeInternal && <section className="panel"><PanelHeader title="Preferencias e incompatibilidades" /><div className="task-list">{preferences.map((preference) => <div className="provider-row" key={preference.id}><strong>{venueName(preference.venueId, props.venueState)}</strong><small>{preference.type} · {preference.reason}</small></div>)}</div></section>}
      </div>
    </>
  );
}

function ProvidersPage({ eventState }: { eventState: EventItem[] }) {
  return (
    <>
      <PageTitle eyebrow="Red externa" title="Proveedores" />
      <DataTable columns={["Proveedor", "Categoría", "Contacto", "Ciudad", "Estado", "Coste medio", "Rating", "Servicios", "Eventos"]} rows={providers.map((provider) => [
        <span className="strong-cell">{provider.name}</span>,
        provider.category,
        `${provider.contact} · ${provider.phone}`,
        provider.city,
        <StatusBadge label={provider.status} />,
        money(provider.averageCost),
        `${provider.rating}/5`,
        provider.services.join(", "),
        <span>{provider.eventIds.map((id) => eventName(id, eventState)).join(", ")}</span>
      ])} />
    </>
  );
}

function TasksPage({ taskState, setTaskState, eventState, setRoute, notify }: { taskState: Task[]; eventState: EventItem[]; setTaskState: React.Dispatch<React.SetStateAction<Task[]>>; setRoute: (route: AppRoute, id?: string) => void; notify: (message: string) => void }) {
  return (
    <>
      <PageTitle eyebrow="Seguimiento" title="Tareas y checklist" />
      <div className="task-board">{["Pendiente", "En curso", "Bloqueada", "Completada"].map((status) => <section className="task-column" key={status}><h3>{status}</h3>{taskState.filter((task) => task.status === status).slice(0, 10).map((task) => <article key={task.id}><div><PriorityBadge label={task.priority} /><span>{task.category}</span></div><strong>{task.title}</strong><small>{eventName(task.eventId, eventState)} · {task.dueDate}</small><button className="mini-button" onClick={() => task.eventId && setRoute("events", task.eventId)}>Abrir evento</button><button className="mini-button" onClick={() => { const next = task.status === "Completada" ? "Pendiente" : "Completada"; setTaskState((items) => items.map((item) => item.id === task.id ? { ...item, status: next } : item)); notify(`Tarea ${next.toLowerCase()}`); }}>{task.status === "Completada" ? "Reabrir" : "Completar"}</button></article>)}</section>)}</div>
    </>
  );
}

function DocumentsPage({ eventState, clientState, workerState }: { eventState: EventItem[]; clientState: Client[]; workerState: Worker[] }) {
  return (
    <>
      <PageTitle eyebrow="Archivo" title="Documentos operativos" />
      <DataTable columns={["Documento", "Tipo", "Entidad", "Estado", "Fecha", "Responsable"]} rows={documents.map((doc) => [
        <span className="strong-cell">{doc.name}</span>,
        doc.type,
        doc.eventId ? eventName(doc.eventId, eventState) : doc.workerId ? workerName(doc.workerId, workerState) : clientName(doc.clientId ?? "", clientState),
        <StatusBadge label={doc.status} />,
        doc.createdAt,
        userName(doc.ownerId)
      ])} />
    </>
  );
}

function ReportsPage({ reportState, eventState, venueState, workerState, currentUser }: { reportState: ServiceReport[]; eventState: EventItem[]; venueState: Venue[]; workerState: Worker[]; currentUser: User }) {
  const entries = reportState.flatMap((report) => report.workerEntries);
  const lateCount = entries.filter((entry) => entry.lateMinutes > 0).length;
  const smokedCount = entries.filter((entry) => entry.smoked).length;
  const averageRating = entries.length ? (entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length).toFixed(1) : "0";
  return (
    <>
      <PageTitle eyebrow="Dirección" title="Informes de servicios y rendimiento" />
      <div className="dashboard-grid">
        <section className="panel"><PanelHeader title="Resumen operativo" /><DetailList items={[["Informes", String(reportState.length)], ["Trabajos valorados", String(entries.length)], ["Media trabajadores", `${averageRating}/5`], ["Llegadas tarde", String(lateCount)], ["Pausas fumar registradas", String(smokedCount)]]} /></section>
        <section className="panel"><PanelHeader title="Incidencias por informe" /><BarList items={reportState.map((report) => [eventName(report.eventId, eventState), Math.min(report.incidents.length * 35, 100)])} /></section>
        <section className="panel wide"><PanelHeader title="Informes post-servicio" /><DataTable columns={["Servicio", "Local", "Fecha", "Camareros", "Incidencias", "Observaciones"]} rows={reportState.map((report) => [
          eventName(report.eventId, eventState),
          venueName(report.venueId, venueState),
          report.date,
          report.workerEntries.map((entry) => workerName(entry.workerId, workerState)).join(", "),
          report.incidents.join(", ") || "Sin incidencias",
          canManageReports(currentUser) ? report.generalNotes : "Información interna restringida"
        ])} /></section>
      </div>
    </>
  );
}

function UrgenciesPage(props: AppStore & { currentUser: User; notify: (message: string) => void; setRoute: (route: AppRoute, id?: string) => void }) {
  const [venueId, setVenueId] = useState(props.venueState[0]?.id ?? "");
  const [eventId, setEventId] = useState(props.eventState[0]?.id ?? "");
  const [type, setType] = useState("Falta personal");
  const [message, setMessage] = useState("");
  const [targets, setTargets] = useState<Role[]>(["Gestión"]);
  const [responseComments, setResponseComments] = useState<Record<string, string>>({});
  const visibleUrgencies = props.urgencyState.filter((urgency) => urgency.targetRoles.includes(props.currentUser.role) || internalRoles.includes(props.currentUser.role));
  const toggleTarget = (role: Role) => setTargets((items) => items.includes(role) ? items.filter((item) => item !== role) : [...items, role]);
  const waiterUsers = users.filter((user) => user.role === "Camarero" && user.workerId);
  const createUrgency = (event: React.FormEvent) => {
    event.preventDefault();
    const urgency: Urgency = {
      id: `urg-${Date.now()}`,
      venueId,
      eventId,
      type,
      message,
      targetRoles: targets,
      status: "Pendiente",
      responses: [],
      createdBy: props.currentUser.id,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    props.setUrgencyState((items) => [urgency, ...items]);
    setMessage("");
    props.notify("Urgencia creada y enviada a los roles seleccionados");
  };
  const updateStatus = (id: string, status: Urgency["status"]) => {
    props.setUrgencyState((items) => items.map((urgency) => urgency.id === id ? { ...urgency, status } : urgency));
    props.notify(`Urgencia marcada como ${status.toLowerCase()}`);
  };
  const respondUrgency = (urgency: Urgency, response: UrgencyResponse["response"]) => {
    if (!props.currentUser.workerId) return;
    const nextResponse: UrgencyResponse = {
      workerId: props.currentUser.workerId,
      response,
      comment: responseComments[urgency.id]?.trim() || undefined,
      respondedAt: new Date().toISOString()
    };
    props.setUrgencyState((items) => items.map((item) => {
      if (item.id !== urgency.id) return item;
      const responses = [...item.responses.filter((entry) => entry.workerId !== nextResponse.workerId), nextResponse];
      return { ...item, responses, status: item.status === "Resuelta" ? item.status : "Respondida" };
    }));
    setResponseComments((items) => ({ ...items, [urgency.id]: "" }));
    props.notify("Respuesta enviada a gestión");
  };
  return (
    <>
      <PageTitle eyebrow="Prioridad" title="Urgencias y notificaciones" />
      <div className="detail-grid">
        {internalRoles.includes(props.currentUser.role) && (
          <form className="panel" onSubmit={createUrgency}>
            <PanelHeader title="Crear urgencia" />
            <label>Local<select value={venueId} onChange={(event) => setVenueId(event.target.value)}>{props.venueState.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}</select></label>
            <label>Servicio/evento<select value={eventId} onChange={(event) => setEventId(event.target.value)}>{props.eventState.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Tipo<select value={type} onChange={(event) => setType(event.target.value)}><option>Falta personal</option><option>Incidencia en local</option><option>Aviso camareros</option><option>Cliente urgente</option><option>Documentación</option></select></label>
            <label>Mensaje<textarea value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
            <div className="check-grid">{(["Admin", "Dirección", "Gestión", "Finanzas", "Camarero"] as Role[]).map((role) => <label key={role} className="check-label"><input type="checkbox" checked={targets.includes(role)} onChange={() => toggleTarget(role)} />{role}</label>)}</div>
            <button className="primary-button full" type="submit">Enviar urgencia</button>
          </form>
        )}
        <section className="panel wide">
          <PanelHeader title="Urgencias visibles" />
          <div className="urgency-list">{visibleUrgencies.map((urgency) => {
            const myResponse = props.currentUser.workerId ? urgency.responses.find((entry) => entry.workerId === props.currentUser.workerId) : undefined;
            const isTargetedWaiter = props.currentUser.role === "Camarero" && urgency.targetRoles.includes("Camarero");
            return (
              <article key={urgency.id} className={urgency.status === "Pendiente" ? "urgency-card pending" : "urgency-card"}>
                <div><StatusBadge label={urgency.status} /><strong>{urgency.type}</strong></div>
                <p>{urgency.message}</p>
                <small>{venueName(urgency.venueId, props.venueState)} · {eventName(urgency.eventId, props.eventState)} · Para {urgency.targetRoles.join(", ")}</small>
                {isTargetedWaiter && urgency.status !== "Resuelta" && (
                  <div className="waiter-response-box">
                    {myResponse ? <StatusBadge label={`Respondido: ${myResponse.response}`} /> : <strong>Respuesta pendiente</strong>}
                    <textarea value={responseComments[urgency.id] ?? ""} onChange={(event) => setResponseComments((items) => ({ ...items, [urgency.id]: event.target.value }))} placeholder="Comentario opcional para gestión" />
                    <div className="button-row">
                      <button className="primary-button" onClick={() => respondUrgency(urgency, "Sí, puedo ir")}>Sí, puedo ir</button>
                      <button className="secondary-button" onClick={() => respondUrgency(urgency, "No puedo ir")}>No puedo ir</button>
                    </div>
                  </div>
                )}
                {internalRoles.includes(props.currentUser.role) && urgency.targetRoles.includes("Camarero") && <UrgencyResponsePanel urgency={urgency} waiterUsers={waiterUsers} store={props} setRoute={props.setRoute} />}
                <div className="button-row">
                  <button className="mini-button" onClick={() => updateStatus(urgency.id, "Vista")}>Marcar vista</button>
                  {internalRoles.includes(props.currentUser.role) && <button className="mini-button" onClick={() => updateStatus(urgency.id, "Resuelta")}>Resolver</button>}
                </div>
              </article>
            );
          })}</div>
        </section>
      </div>
    </>
  );
}

function UrgencyResponsePanel({ urgency, waiterUsers, store, setRoute }: { urgency: Urgency; waiterUsers: User[]; store: AppStore; setRoute: (route: AppRoute, id?: string) => void }) {
  const rows = waiterUsers
    .map((user) => {
      const worker = store.workerState.find((item) => item.id === user.workerId);
      if (!worker) return null;
      const response = urgency.responses.find((entry) => entry.workerId === worker.id);
      const occupancy = getWorkerOccupancy(worker, store.eventState, store.venueState);
      const fit = getWorkerVenueFit(worker, urgency.venueId, store);
      const recommendation = getRecommendationScore(worker, urgency.venueId, store);
      const responseRank = response?.response === "Sí, puedo ir" ? 0 : response?.response === "No puedo ir" ? 2 : 1;
      return { user, worker, response, occupancy, fit, recommendation, responseRank };
    })
    .filter(Boolean)
    .sort((a, b) => (a!.responseRank - b!.responseRank) || (b!.recommendation - a!.recommendation));

  return (
    <div className="response-panel">
      <strong>Respuestas de camareros</strong>
      <DataTable columns={["Camarero", "Respuesta", "Puntuación", "Disponibilidad", "Compatibilidad", "Incidencias", "Ficha"]} rows={rows.map((row) => [
        <span className="strong-cell">{row!.worker.name}</span>,
        row!.response ? <StatusBadge label={row!.response.response} /> : <StatusBadge label="Pendiente" />,
        `${row!.recommendation}/10`,
        row!.occupancy.eventId ? <button className="link-button" onClick={() => setRoute("events", row!.occupancy.eventId)}>{row!.occupancy.shortLabel}</button> : row!.occupancy.shortLabel,
        row!.fit.label,
        row!.fit.incidents ? `${row!.fit.incidents} relevantes` : "Sin incidencias",
        <button className="mini-button" onClick={() => setRoute("workers", row!.worker.id)}>Ver fichero</button>
      ])} />
    </div>
  );
}

function SettingsPage({ notify }: { notify: (message: string) => void }) {
  return (
    <>
      <PageTitle eyebrow="Sistema" title="Configuración" />
      <div className="settings-grid">
        {["Usuarios internos", "Roles y permisos", "Categorías de servicios", "Estados personalizables", "Plantillas de email", "Plantillas de presupuesto", "Datos de empresa"].map((item) => <section className="panel" key={item}><PanelHeader title={item} /><p className="notes">Configuración operativa lista para conectarse a backend. En V1 permite validar categorías y permisos visibles.</p><button className="secondary-button" onClick={() => notify(`${item}: edición preparada para V2 con backend`)}>Editar</button></section>)}
      </div>
    </>
  );
}

function EntityDrawer({ kind, onClose, store, notify, setRoute }: { kind: Exclude<DrawerKind, null>; onClose: () => void; store: AppStore; notify: (message: string) => void; setRoute: (route: AppRoute, id?: string) => void }) {
  const title = kind === "lead" ? "Crear nuevo lead" : kind === "event" ? "Crear nuevo evento" : kind === "quote" ? "Crear presupuesto" : "Alta de trabajador";
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState("u-2");
  const [date, setDate] = useState("2026-07-05");
  const [notes, setNotes] = useState("");
  const [clientId, setClientId] = useState(store.clientState[0]?.id ?? "");
  const [eventType, setEventType] = useState("Evento corporativo");
  const [workerRole, setWorkerRole] = useState("Camarero");
  return (
    <div className="drawer-backdrop">
      <form className="drawer" onSubmit={(event) => {
        event.preventDefault();
        const id = Date.now();
        if (kind === "lead") {
          const newClient: Client = {
            id: `c-${id}`,
            kind: "lead",
            name,
            type: "Empresa",
            contactName: name,
            email: `${name.toLowerCase().replace(/\W+/g, ".")}@lead.njevents.es`,
            phone: "+34 600 000 000",
            source: "Formulario interno",
            status: "Nuevo",
            eventType,
            estimatedValue: 12000,
            lastContactAt: new Date().toISOString().slice(0, 10),
            nextActionAt: date,
            ownerId,
            notes
          };
          store.setClientState((items) => [newClient, ...items]);
          notify(`Lead ${name} creado`);
          setRoute("crm", newClient.id);
        }
        if (kind === "event") {
          const newEvent: EventItem = {
            id: `e-${id}`,
            name,
            clientId,
            type: eventType,
            status: "Lead",
            date,
            startTime: "18:00",
            endTime: "00:00",
            location: "Ubicación por confirmar",
            guestCount: 100,
            budget: 12000,
            serviceIds: ["s-1", "s-4"],
            workerIds: [],
            requiredWorkers: 4,
            providerIds: [],
            taskIds: [],
            ownerId,
            notes,
            createdAt: new Date().toISOString().slice(0, 10),
            updatedAt: new Date().toISOString().slice(0, 10)
          };
          store.setEventState((items) => [newEvent, ...items]);
          notify(`Evento ${name} creado`);
          setRoute("events", newEvent.id);
        }
        if (kind === "quote") {
          const targetEvent = store.eventState.find((item) => item.clientId === clientId) ?? store.eventState[0];
          const line = { serviceId: "s-1", quantity: 4, unitPrice: 28 };
          const subtotal = line.quantity * line.unitPrice;
          const tax = Math.round(subtotal * 0.21);
          const newQuote: Quote = {
            id: `q-${id}`,
            clientId,
            eventId: targetEvent.id,
            status: "Borrador",
            version: 1,
            validUntil: date,
            subtotal,
            discount: 0,
            tax,
            total: subtotal + tax,
            lines: [line],
            notes
          };
          store.setQuoteState((items) => [newQuote, ...items]);
          notify(`Presupuesto ${newQuote.id} creado`);
          setRoute("quotes", newQuote.id);
        }
        if (kind === "worker") {
          const newWorker: Worker = {
            id: `w-${id}`,
            name,
            email: `${name.toLowerCase().replace(/\W+/g, ".")}@staff.njevents.es`,
            phone: "+34 600 000 000",
            city: "Madrid",
            primaryRole: workerRole,
            secondaryRoles: ["Personal auxiliar"],
            status: "Disponible",
            availability: "Completa",
            hourlyRate: 28,
            rating: 4.5,
            documentsStatus: "Pendiente",
            experience: "Alta nueva pendiente de evaluación en servicio real",
            hasCar: false,
            strengths: ["Disponibilidad inicial"],
            weaknesses: ["Sin historial suficiente"],
            workStyle: "Pendiente de valoración por gestión",
            notes
          };
          store.setWorkerState((items) => [newWorker, ...items]);
          notify(`Trabajador ${name} creado`);
          setRoute("workers", newWorker.id);
        }
        onClose();
      }}>
        <div className="drawer-header"><h2>{title}</h2><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div>
        <label>Nombre<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre o título" required /></label>
        {(kind === "event" || kind === "quote") && <label>Cliente<select value={clientId} onChange={(event) => setClientId(event.target.value)}>{store.clientState.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label>}
        {(kind === "lead" || kind === "event") && <label>Tipo de evento<select value={eventType} onChange={(event) => setEventType(event.target.value)}><option>Boda</option><option>Evento corporativo</option><option>Festival</option><option>Fiesta privada</option><option>Barra</option><option>Catering</option><option>Evento musical</option></select></label>}
        {kind === "worker" && <label>Rol principal<select value={workerRole} onChange={(event) => setWorkerRole(event.target.value)}><option>Camarero</option><option>Cocinero</option><option>DJ</option><option>Técnico de sonido</option><option>Fotógrafo</option><option>Coordinador</option><option>Personal de barra</option></select></label>}
        <label>Responsable<select value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>{users.map((user) => <option key={user.id} value={user.id}>{user.name} · {user.role}</option>)}</select></label>
        <label>Fecha objetivo<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Notas<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Notas internas" /></label>
        <button className="primary-button full" type="submit">Guardar</button>
      </form>
    </div>
  );
}

function PanelHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <div className="panel-header"><h2>{title}</h2>{action && <button className="mini-button" onClick={onAction}>{action}</button>}</div>;
}

function DataTable({ columns, rows }: { columns: string[]; rows: React.ReactNode[][] }) {
  return <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table>{rows.length === 0 && <EmptyState />}</div>;
}

function EmptyState() {
  return <div className="empty-state"><Filter size={20} /> No hay resultados con los filtros actuales</div>;
}

function FilterBar({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: string[] }) {
  return <div className="filter-bar">{options.map((option) => <button key={option} className={option === value ? "active" : ""} onClick={() => onChange(option)}>{option}</button>)}</div>;
}

function DetailList({ items, compact = false }: { items: [string, React.ReactNode][]; compact?: boolean }) {
  return <dl className={compact ? "detail-list compact" : "detail-list"}>{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function Timeline({ items }: { items: { title: string; meta: string }[] }) {
  return <div className="timeline">{items.map((item, index) => <div key={`${item.title}-${index}`}><span></span><strong>{item.title}</strong><small>{item.meta}</small></div>)}</div>;
}

function BarList({ items }: { items: [string, number][] }) {
  return <div className="bar-list">{items.map(([label, value]) => <div key={label}><div><span>{label}</span><strong>{value}%</strong></div><i style={{ width: `${value}%` }} /></div>)}</div>;
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return <div className="task-row"><button className={task.status === "Completada" ? "check done" : "check"} onClick={onToggle}>{task.status === "Completada" && <CheckCircle2 size={14} />}</button><div><strong>{task.title}</strong><small>{task.category} · {task.dueDate} · {userName(task.ownerId)}</small></div><PriorityBadge label={task.priority} /></div>;
}

function KanbanBoard({ events, clients, setRoute }: { events: EventItem[]; clients: Client[]; setRoute: (route: AppRoute, id?: string) => void }) {
  const columns = ["Lead", "Contactado", "En presupuesto", "Presupuesto enviado", "Negociación", "Confirmado", "En producción", "Equipo pendiente", "Listo para ejecutar", "Finalizado", "Facturado", "Cancelado"];
  return <div className="kanban">{columns.map((column) => <section key={column}><h3>{column}</h3>{events.filter((event) => event.status === column).map((event) => <button key={event.id} onClick={() => setRoute("events", event.id)}><strong>{event.name}</strong><small>{event.date} · {clientName(event.clientId, clients)}</small><span>{money(event.budget)}</span></button>)}</section>)}</div>;
}

function Avatar({ name }: { name: string }) {
  return <span className="avatar">{name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>;
}

function matches(value: string, query: string) {
  return value.toLowerCase().includes(query.toLowerCase());
}

function buildSearchResults(query: string, store: AppStore, currentUser: User) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const resultMap = new Map<string, { id: string; title: string; category: string; meta: string; route: AppRoute; entityId?: string }>();
  const add = (result: { id: string; title: string; category: string; meta: string; route: AppRoute; entityId?: string }) => {
    if (canAccess(currentUser, result.route)) resultMap.set(`${result.category}-${result.id}`, result);
  };
  const hit = (...values: string[]) => values.join(" ").toLowerCase().includes(q);

  store.workerState
    .filter((worker) => currentUser.role !== "Camarero" || worker.id === currentUser.workerId)
    .forEach((worker) => {
      if (hit(worker.name, worker.primaryRole, worker.city, worker.phone)) add({ id: worker.id, title: worker.name, category: worker.primaryRole.includes("Camarero") ? "Camarero" : "Trabajador", meta: `${worker.city} · ${worker.status}`, route: "workers", entityId: worker.id });
    });
  store.venueState.forEach((venue) => {
    if (hit(venue.name, venue.city, venue.contactName)) add({ id: venue.id, title: venue.name, category: "Local", meta: `${venue.city} · ${venue.contactName}`, route: "services" });
  });
  store.eventState.forEach((event) => {
    if (hit(event.name, event.type, event.location)) add({ id: event.id, title: event.name, category: "Evento", meta: `${event.date} · ${event.status}`, route: "events", entityId: event.id });
  });
  services.forEach((service) => {
    if (hit(service.name, service.category, service.description)) add({ id: service.id, title: service.name, category: "Servicio", meta: `${service.category} · ${money(service.basePrice)}`, route: "services" });
  });
  store.reportState.forEach((report) => {
    const event = store.eventState.find((item) => item.id === report.eventId);
    const venue = store.venueState.find((item) => item.id === report.venueId);
    if (hit(report.id, event?.name ?? "", venue?.name ?? "", report.generalNotes)) add({ id: report.id, title: `Informe ${event?.name ?? report.id}`, category: "Informe", meta: `${venue?.name ?? "Local"} · ${report.date}`, route: "reports" });
  });
  store.urgencyState.forEach((urgency) => {
    if (!urgency.targetRoles.includes(currentUser.role) && !internalRoles.includes(currentUser.role)) return;
    if (hit(urgency.type, urgency.message, urgency.status)) add({ id: urgency.id, title: urgency.type, category: "Urgencia", meta: `${urgency.status} · ${urgency.message}`, route: "urgencies", entityId: urgency.id });
  });
  store.clientState.forEach((client) => {
    if (hit(client.name, client.contactName, client.eventType)) add({ id: client.id, title: client.name, category: client.kind === "lead" ? "Lead" : "Cliente", meta: `${client.eventType} · ${client.status}`, route: "crm", entityId: client.id });
  });

  return Array.from(resultMap.values());
}

function getOperationalAlerts(store: Pick<AppStore, "eventState" | "taskState" | "quoteState" | "workerState" | "urgencyState">, currentUser?: User) {
  const alerts: { id: string; message: string; priority: "Alta" | "Media" | "Baja"; route?: AppRoute; entityId?: string }[] = [];
  const today = new Date("2026-06-12");

  store.eventState.forEach((event) => {
    const missingWorkers = Math.max(event.requiredWorkers - event.workerIds.length, 0);
    const eventDate = new Date(event.date);
    const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / 86400000);
    const openTasks = store.taskState.filter((task) => task.eventId === event.id && task.status !== "Completada").length;
    if (missingWorkers > 0 && ["Confirmado", "En producción", "Equipo pendiente"].includes(event.status)) {
      alerts.push({ id: `workers-${event.id}`, message: `${event.name}: faltan ${missingWorkers} trabajadores`, priority: missingWorkers > 4 ? "Alta" : "Media", route: "events", entityId: event.id });
    }
    if (daysUntil >= 0 && daysUntil <= 7 && openTasks > 0) {
      alerts.push({ id: `tasks-${event.id}`, message: `${event.name}: ${openTasks} tareas abiertas a ${daysUntil} días`, priority: "Alta", route: "events", entityId: event.id });
    }
  });

  store.quoteState.forEach((quote) => {
    const validUntil = new Date(quote.validUntil);
    const daysUntil = Math.ceil((validUntil.getTime() - today.getTime()) / 86400000);
    if (["Enviado", "Visto", "Borrador"].includes(quote.status) && daysUntil <= 7) {
      alerts.push({ id: `quote-${quote.id}`, message: `${quote.id}: presupuesto pendiente caduca en ${daysUntil} días`, priority: daysUntil <= 2 ? "Alta" : "Media", route: "quotes", entityId: quote.id });
    }
  });

  const incompleteDocs = store.workerState.filter((worker) => worker.documentsStatus !== "Validada");
  if (incompleteDocs.length > 0) {
    alerts.push({ id: "worker-docs", message: `${incompleteDocs.length} trabajadores con documentación pendiente`, priority: "Media", route: "workers" });
  }

  store.urgencyState
    .filter((urgency) => !currentUser || urgency.targetRoles.includes(currentUser.role) || internalRoles.includes(currentUser.role))
    .forEach((urgency) => {
      if (urgency.status !== "Resuelta") alerts.unshift({ id: urgency.id, message: urgency.message, priority: urgency.status === "Pendiente" ? "Alta" : "Media", route: "urgencies", entityId: urgency.id });
    });

  return alerts.sort((a, b) => (a.priority === "Alta" ? -1 : 1) - (b.priority === "Alta" ? -1 : 1));
}

function clientName(id: string, source = clients) {
  return source.find((client) => client.id === id)?.name ?? "Sin cliente";
}
function eventName(id?: string, source = events) {
  return source.find((event) => event.id === id)?.name ?? "Sin evento";
}
function serviceName(id: string) {
  return services.find((service) => service.id === id)?.name ?? id;
}
function userName(id: string) {
  return users.find((user) => user.id === id)?.name ?? "Equipo NJevents";
}
function workerName(id: string, source = workers) {
  return source.find((worker) => worker.id === id)?.name ?? "Trabajador";
}

function venueName(id?: string, source = venues) {
  return source.find((venue) => venue.id === id)?.name ?? "Local sin asignar";
}

function workerScore(worker: Worker) {
  return Number((worker.rating * 2).toFixed(1));
}

function getWorkerOccupancy(worker: Worker, eventsSource: EventItem[], venuesSource: Venue[]) {
  const activeEvent = eventsSource
    .filter((event) => event.workerIds.includes(worker.id) && !["Finalizado", "Facturado", "Cancelado"].includes(event.status))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  if (activeEvent) {
    return {
      label: `Ocupado en ${activeEvent.name} (${venueName(activeEvent.venueId, venuesSource)} · ${activeEvent.startTime}-${activeEvent.endTime})`,
      shortLabel: `Ocupado en ${activeEvent.name}`,
      eventId: activeEvent.id,
      busy: true
    };
  }
  if (worker.status === "Ocupado") {
    return { label: "Ocupado sin servicio vinculado", shortLabel: "Ocupado", eventId: undefined, busy: true };
  }
  return { label: "Libre", shortLabel: "Libre", eventId: undefined, busy: false };
}

function getWorkerVenueFit(worker: Worker, venueId: string | undefined, store: Pick<AppStore, "eventState" | "venueState" | "preferenceState" | "reportState">) {
  if (!venueId) return { label: "Sin local asignado", preferred: false, blocked: false, workedBefore: false, incidents: 0 };
  const preference = store.preferenceState.find((item) => item.venueId === venueId && item.workerId === worker.id);
  const workedBefore = store.eventState.some((event) => event.venueId === venueId && event.workerIds.includes(worker.id)) || store.reportState.some((report) => report.venueId === venueId && report.workerEntries.some((entry) => entry.workerId === worker.id));
  const incidents = store.reportState
    .filter((report) => report.venueId === venueId)
    .flatMap((report) => report.workerEntries)
    .filter((entry) => entry.workerId === worker.id)
    .reduce((total, entry) => total + entry.incidents.length + (entry.lateMinutes > 0 ? 1 : 0) + (entry.smoked ? 1 : 0), 0);
  const preferred = preference?.type === "Preferido";
  const blocked = preference?.type === "No recomendado";
  const label = blocked ? `No recomendado: ${preference?.reason}` : preferred ? `Preferido: ${preference?.reason}` : workedBefore ? "Ya trabajó en este local" : "Sin histórico en este local";
  return { label, preferred, blocked, workedBefore, incidents };
}

function getRecommendationScore(worker: Worker, venueId: string | undefined, store: Pick<AppStore, "eventState" | "venueState" | "preferenceState" | "reportState">) {
  const occupancy = getWorkerOccupancy(worker, store.eventState, store.venueState);
  const fit = getWorkerVenueFit(worker, venueId, store);
  const reportEntries = store.reportState.flatMap((report) => report.workerEntries).filter((entry) => entry.workerId === worker.id);
  const avgReportRating = reportEntries.length ? reportEntries.reduce((sum, entry) => sum + entry.rating, 0) / reportEntries.length : worker.rating;
  const incidentPenalty = Math.min(fit.incidents * 0.6, 2.5);
  const score = workerScore(worker) + (occupancy.busy ? -2 : 1.5) + (fit.preferred ? 2 : 0) + (fit.blocked ? -5 : 0) + (fit.workedBefore ? 0.8 : 0) + (avgReportRating - 3) * 0.4 - incidentPenalty;
  return Math.max(0, Math.min(10, Number(score.toFixed(1))));
}

function isWaiter(worker: Worker) {
  return [worker.primaryRole, ...worker.secondaryRoles].some((role) => /camarero|barra|sala/i.test(role));
}

function getSuggestedWorkers(event: EventItem, store: Pick<AppStore, "workerState" | "eventState" | "venueState" | "preferenceState" | "reportState">) {
  return store.workerState
    .filter((worker) => isWaiter(worker) && !event.workerIds.includes(worker.id) && worker.status !== "Inactivo")
    .sort((a, b) => getRecommendationScore(b, event.venueId, store) - getRecommendationScore(a, event.venueId, store));
}

createRoot(document.getElementById("root")!).render(<App />);

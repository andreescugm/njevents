export type AppRoute =
  | "login"
  | "dashboard"
  | "crm"
  | "events"
  | "calendar"
  | "quotes"
  | "services"
  | "workers"
  | "providers"
  | "tasks"
  | "urgencies"
  | "documents"
  | "reports"
  | "settings";

export type Role = "Admin" | "Dirección" | "Finanzas" | "Gestión" | "Camarero" | "Comercial" | "Producción" | "Coordinador de evento" | "RRHH / Staff Manager";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  username: string;
  password: string;
  workerId?: string;
}

export interface Client {
  id: string;
  kind: "lead" | "client";
  name: string;
  type: "Particular" | "Empresa" | "Agencia" | "Institución";
  contactName: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  eventType: string;
  estimatedValue: number;
  lastContactAt: string;
  nextActionAt: string;
  ownerId: string;
  notes: string;
}

export interface EventItem {
  id: string;
  name: string;
  clientId: string;
  type: string;
  status: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  venueId?: string;
  guestCount: number;
  budget: number;
  serviceIds: string[];
  workerIds: string[];
  requiredWorkers: number;
  providerIds: string[];
  taskIds: string[];
  quoteId?: string;
  ownerId: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  unit: string;
  resources: string[];
  margin: number;
  active: boolean;
}

export interface QuoteLine {
  serviceId: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  clientId: string;
  eventId: string;
  status: string;
  version: number;
  validUntil: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  lines: QuoteLine[];
  notes: string;
}

export interface Worker {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  primaryRole: string;
  secondaryRoles: string[];
  status: string;
  availability: string;
  hourlyRate: number;
  rating: number;
  documentsStatus: string;
  experience: string;
  hasCar: boolean;
  strengths: string[];
  weaknesses: string[];
  workStyle: string;
  notes: string;
}

export interface Venue {
  id: string;
  name: string;
  city: string;
  address: string;
  contactName: string;
  phone: string;
  preferredWorkerIds: string[];
  blockedWorkerIds: string[];
  notes: string;
}

export interface VenueWorkerPreference {
  id: string;
  venueId: string;
  workerId: string;
  type: "Preferido" | "No recomendado";
  reason: string;
  notes: string;
  createdAt: string;
}

export interface ServiceReportWorkerEntry {
  workerId: string;
  startTime: string;
  endTime: string;
  smoked: boolean;
  lateMinutes: number;
  rating: number;
  incidents: string[];
  internalComments: string;
}

export interface ServiceReport {
  id: string;
  eventId: string;
  venueId: string;
  date: string;
  workerEntries: ServiceReportWorkerEntry[];
  incidents: string[];
  generalNotes: string;
  createdBy: string;
  createdAt: string;
}

export interface UrgencyResponse {
  workerId: string;
  response: "Sí, puedo ir" | "No puedo ir";
  comment?: string;
  respondedAt: string;
}

export interface Urgency {
  id: string;
  venueId?: string;
  eventId?: string;
  type: string;
  message: string;
  targetRoles: Role[];
  status: "Pendiente" | "Respondida" | "Vista" | "Resuelta";
  responses: UrgencyResponse[];
  createdBy: string;
  createdAt: string;
}

export interface Provider {
  id: string;
  name: string;
  category: string;
  contact: string;
  email: string;
  phone: string;
  city: string;
  services: string[];
  status: string;
  rating: number;
  averageCost: number;
  eventIds: string[];
  notes: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: "Pendiente" | "En curso" | "Bloqueada" | "Completada";
  priority: "Alta" | "Media" | "Baja";
  dueDate: string;
  ownerId: string;
  eventId?: string;
  category: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  status: string;
  eventId?: string;
  clientId?: string;
  workerId?: string;
  ownerId: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  actor: string;
  date: string;
  entityType: "client" | "event" | "quote" | "worker";
  entityId: string;
}

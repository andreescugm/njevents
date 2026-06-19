import type { ActivityLog, Client, DocumentItem, EventItem, Provider, Quote, Service, ServiceReport, Task, Urgency, User, Venue, VenueWorkerPreference, Worker } from "./types";

export const users: User[] = [
  { id: "u-1", name: "Natalia Jiménez", email: "direccion@njevents.es", role: "Dirección", username: "direccion", password: "direccion" },
  { id: "u-2", name: "Admin NJevents", email: "admin@njevents.es", role: "Admin", username: "admin", password: "admin" },
  { id: "u-3", name: "Marta Soler", email: "gestion@njevents.es", role: "Gestión", username: "gestion", password: "gestion" },
  { id: "u-4", name: "Lucía Vidal", email: "finanzas@njevents.es", role: "Finanzas", username: "finanzas", password: "finanzas" },
  { id: "u-5", name: "Ana Molina", email: "ana.molina@staff.njevents.es", role: "Camarero", username: "camarero", password: "camarero", workerId: "w-1" },
  { id: "u-6", name: "Mario Torres", email: "mario.torres@staff.njevents.es", role: "Camarero", username: "camarero2", password: "camarero2", workerId: "w-2" },
  { id: "u-7", name: "Sara López", email: "sara.lopez@staff.njevents.es", role: "Camarero", username: "camarero3", password: "camarero3", workerId: "w-7" },
  { id: "u-8", name: "Diego Rivas", email: "diego.rivas@staff.njevents.es", role: "Camarero", username: "camarero4", password: "camarero4", workerId: "w-10" }
];

export const venues: Venue[] = [
  { id: "v-1", name: "Finca La Vega", city: "Madrid", address: "Camino de la Vega 12", contactName: "Javier Ramos", phone: "+34 918 410 902", preferredWorkerIds: ["w-1", "w-2", "w-3"], blockedWorkerIds: ["w-7"], notes: "Prefiere equipo estable de bodas y jefes de sala con experiencia." },
  { id: "v-2", name: "Palacio Neptuno", city: "Madrid", address: "Calle Cervantes 42", contactName: "Paula Martín", phone: "+34 915 220 100", preferredWorkerIds: ["w-4", "w-5", "w-9"], blockedWorkerIds: [], notes: "Eventos corporativos con protocolo estricto." },
  { id: "v-3", name: "Recinto Costa Sur", city: "Valencia", address: "Av. Puerto 18", contactName: "Rafa León", phone: "+34 650 884 120", preferredWorkerIds: ["w-6", "w-10"], blockedWorkerIds: ["w-16"], notes: "Servicios de barras con alta presión y turnos largos." },
  { id: "v-4", name: "Hotel Marea Gran Vía", city: "Madrid", address: "Gran Vía 101", contactName: "Sofía Durán", phone: "+34 932 110 040", preferredWorkerIds: ["w-3", "w-15", "w-18"], blockedWorkerIds: [], notes: "Cliente recurrente, valora discreción y uniformidad." },
  { id: "v-5", name: "Bodega Altamira", city: "Logroño", address: "Camino del Vino 5", contactName: "Teresa Núñez", phone: "+34 941 200 900", preferredWorkerIds: ["w-12", "w-13", "w-20"], blockedWorkerIds: [], notes: "Servicios gastronómicos con sumillería." }
];

export const services: Service[] = [
  { id: "s-1", name: "Camareros", category: "Personal", description: "Equipo de sala y barra para eventos sociales y corporativos.", basePrice: 28, unit: "hora/persona", resources: ["Uniforme", "Briefing"], margin: 35, active: true },
  { id: "s-2", name: "Cocineros", category: "Catering", description: "Cocina de apoyo, pase y emplatado en finca o venue.", basePrice: 36, unit: "hora/persona", resources: ["EPIs", "Menaje"], margin: 30, active: true },
  { id: "s-3", name: "Jefe de sala", category: "Personal", description: "Coordinación de servicio, timing y equipos de camareros.", basePrice: 42, unit: "hora", resources: ["Plan de sala"], margin: 34, active: true },
  { id: "s-4", name: "DJ", category: "Música", description: "Sesión musical adaptada a briefing, invitados y horario.", basePrice: 650, unit: "evento", resources: ["Cabina", "Playlist"], margin: 42, active: true },
  { id: "s-5", name: "Sonido", category: "Producción técnica", description: "PA, microfonía, mesa y técnico de sonido.", basePrice: 950, unit: "evento", resources: ["PA", "Técnico"], margin: 31, active: true },
  { id: "s-6", name: "Iluminación", category: "Producción técnica", description: "Diseño básico de luz ambiental, pista y escenario.", basePrice: 780, unit: "evento", resources: ["Focos", "Control"], margin: 29, active: true },
  { id: "s-7", name: "Fotografía", category: "Contenido", description: "Cobertura fotográfica social o corporativa.", basePrice: 850, unit: "jornada", resources: ["Cámara", "Edición"], margin: 38, active: true },
  { id: "s-8", name: "Vídeo", category: "Contenido", description: "Aftermovie, resumen corporativo o cobertura de boda.", basePrice: 1200, unit: "jornada", resources: ["Cámara", "Audio"], margin: 36, active: true },
  { id: "s-9", name: "Fotomatón", category: "Experiencia", description: "Fotomatón personalizado con atrezzo y galería.", basePrice: 520, unit: "evento", resources: ["Cabina", "Atrezzo"], margin: 46, active: true },
  { id: "s-10", name: "Plataforma 360", category: "Experiencia", description: "Plataforma de vídeo 360 para contenido social.", basePrice: 690, unit: "evento", resources: ["Operador", "Branding"], margin: 44, active: true },
  { id: "s-11", name: "Sumiller", category: "Gastronomía", description: "Servicio experto para cata, maridaje y atención premium.", basePrice: 390, unit: "evento", resources: ["Carta vinos"], margin: 33, active: true },
  { id: "s-12", name: "Barra libre", category: "Barras", description: "Diseño, montaje y servicio de barra libre.", basePrice: 22, unit: "invitado", resources: ["Bebida", "Cristalería"], margin: 41, active: true },
  { id: "s-13", name: "Gestión de barras", category: "Barras", description: "Operación integral de barras en festivales y fiestas.", basePrice: 1500, unit: "jornada", resources: ["TPV", "Stock"], margin: 39, active: true },
  { id: "s-14", name: "Animación", category: "Experiencia", description: "Animadores, performance y dinamización de invitados.", basePrice: 480, unit: "evento", resources: ["Briefing"], margin: 37, active: true },
  { id: "s-15", name: "Decoración", category: "Ambientación", description: "Decoración floral, mobiliario y styling de espacios.", basePrice: 1300, unit: "proyecto", resources: ["Moodboard", "Montaje"], margin: 32, active: true },
  { id: "s-16", name: "Música en vivo", category: "Música", description: "Dúos, grupos y música ceremonial o cocktail.", basePrice: 950, unit: "pase", resources: ["Backline"], margin: 28, active: true },
  { id: "s-17", name: "Personal auxiliar", category: "Personal", description: "Montaje, accesos, guardarropa y apoyo operativo.", basePrice: 24, unit: "hora/persona", resources: ["Uniforme"], margin: 34, active: true },
  { id: "s-18", name: "Catering", category: "Catering", description: "Menús cocktail, sentado y estaciones gastronómicas.", basePrice: 68, unit: "invitado", resources: ["Cocina", "Menaje"], margin: 27, active: true },
  { id: "s-19", name: "Producción técnica", category: "Producción técnica", description: "Plan técnico, rider, montaje y coordinación de escena.", basePrice: 1800, unit: "proyecto", resources: ["Rider", "Equipo técnico"], margin: 30, active: true },
  { id: "s-20", name: "Azafatos/as", category: "Personal", description: "Recepción, acreditaciones y acompañamiento de invitados.", basePrice: 26, unit: "hora/persona", resources: ["Uniforme", "Listado"], margin: 36, active: true }
];

export const clients: Client[] = [
  { id: "c-1", kind: "client", name: "Clara & Mateo", type: "Particular", contactName: "Clara Gómez", email: "clara.gomez@mail.com", phone: "+34 611 204 188", source: "Instagram", status: "Confirmado", eventType: "Boda", estimatedValue: 28500, lastContactAt: "2026-06-10", nextActionAt: "2026-06-14", ownerId: "u-2", notes: "Boda premium con énfasis en iluminación y música." },
  { id: "c-2", kind: "client", name: "Grupo Nexo Consulting", type: "Empresa", contactName: "Paula Martín", email: "eventos@nexo.com", phone: "+34 915 220 100", source: "Recomendación", status: "Presupuesto enviado", eventType: "Evento corporativo", estimatedValue: 18400, lastContactAt: "2026-06-09", nextActionAt: "2026-06-13", ownerId: "u-2", notes: "Cliente corporativo recurrente." },
  { id: "c-3", kind: "lead", name: "Festival Costa Sur", type: "Empresa", contactName: "Rafa León", email: "produccion@costasurfest.es", phone: "+34 650 884 120", source: "Web", status: "Negociación", eventType: "Festival", estimatedValue: 46000, lastContactAt: "2026-06-11", nextActionAt: "2026-06-12", ownerId: "u-1", notes: "Barras, sonido y staffing intensivo." },
  { id: "c-4", kind: "lead", name: "Laura Benítez", type: "Particular", contactName: "Laura Benítez", email: "laura.benitez@mail.com", phone: "+34 622 340 001", source: "Bodas.net", status: "En presupuesto", eventType: "Boda", estimatedValue: 22000, lastContactAt: "2026-06-08", nextActionAt: "2026-06-13", ownerId: "u-2", notes: "Quiere barra libre, DJ y plataforma 360." },
  { id: "c-5", kind: "client", name: "Finca La Vega", type: "Empresa", contactName: "Javier Ramos", email: "reservas@fincalavega.es", phone: "+34 918 410 902", source: "Partner", status: "Confirmado", eventType: "Boda", estimatedValue: 15400, lastContactAt: "2026-06-07", nextActionAt: "2026-06-15", ownerId: "u-3", notes: "Venue colaborador con varios eventos." },
  { id: "c-6", kind: "lead", name: "Agencia Prisma Live", type: "Agencia", contactName: "Irene Salas", email: "irene@prismalive.es", phone: "+34 600 811 455", source: "LinkedIn", status: "Contactado", eventType: "Evento musical", estimatedValue: 31000, lastContactAt: "2026-06-06", nextActionAt: "2026-06-12", ownerId: "u-1", notes: "Busca partner de producción técnica." },
  { id: "c-7", kind: "client", name: "Marea Hotels", type: "Empresa", contactName: "Sofía Durán", email: "marketing@mareahotels.com", phone: "+34 932 110 040", source: "Cliente recurrente", status: "Confirmado", eventType: "Evento corporativo", estimatedValue: 24800, lastContactAt: "2026-06-05", nextActionAt: "2026-06-20", ownerId: "u-2", notes: "Activación de marca con DJ y cocktail." },
  { id: "c-8", kind: "lead", name: "Cumpleaños Privado El Plantío", type: "Particular", contactName: "Nacho Pardo", email: "nacho.pardo@mail.com", phone: "+34 644 212 404", source: "Google", status: "Nuevo", eventType: "Fiesta privada", estimatedValue: 9800, lastContactAt: "2026-06-12", nextActionAt: "2026-06-12", ownerId: "u-2", notes: "Quiere barra, DJ y camareros." },
  { id: "c-9", kind: "client", name: "Bodega Altamira", type: "Empresa", contactName: "Teresa Núñez", email: "teresa@altamira.es", phone: "+34 941 200 900", source: "Recomendación", status: "Confirmado", eventType: "Catering", estimatedValue: 13200, lastContactAt: "2026-06-04", nextActionAt: "2026-06-18", ownerId: "u-3", notes: "Evento con sumiller y música en vivo." },
  { id: "c-10", kind: "lead", name: "Ayuntamiento de Valdemar", type: "Institución", contactName: "Ana Torres", email: "cultura@valdemar.es", phone: "+34 918 112 211", source: "Licitación", status: "En presupuesto", eventType: "Festival", estimatedValue: 39000, lastContactAt: "2026-06-03", nextActionAt: "2026-06-17", ownerId: "u-1", notes: "Festival de verano con barras y escenario." },
  { id: "c-11", kind: "lead", name: "Elena & Sergio", type: "Particular", contactName: "Elena Sanz", email: "elena.sanz@mail.com", phone: "+34 633 909 188", source: "Instagram", status: "Presupuesto enviado", eventType: "Boda", estimatedValue: 26500, lastContactAt: "2026-06-02", nextActionAt: "2026-06-14", ownerId: "u-2", notes: "Pendiente confirmar decoración y vídeo." },
  { id: "c-12", kind: "client", name: "TechNova Iberia", type: "Empresa", contactName: "Miguel Arias", email: "people@technova.es", phone: "+34 910 991 222", source: "Web", status: "Confirmado", eventType: "Evento corporativo", estimatedValue: 17500, lastContactAt: "2026-06-01", nextActionAt: "2026-06-16", ownerId: "u-2", notes: "Afterwork con catering, DJ y foto." },
  { id: "c-13", kind: "lead", name: "Casa Rural Los Olivos", type: "Empresa", contactName: "Raquel Mora", email: "hola@losolivos.es", phone: "+34 925 300 811", source: "Partner", status: "Contactado", eventType: "Boda", estimatedValue: 20500, lastContactAt: "2026-05-30", nextActionAt: "2026-06-12", ownerId: "u-3", notes: "Necesita proveedor estable de eventos." },
  { id: "c-14", kind: "lead", name: "Marca Aura Beauty", type: "Empresa", contactName: "Candela Ruiz", email: "brand@aurabeauty.es", phone: "+34 935 200 300", source: "LinkedIn", status: "Nuevo", eventType: "Evento corporativo", estimatedValue: 14200, lastContactAt: "2026-06-12", nextActionAt: "2026-06-13", ownerId: "u-2", notes: "Lanzamiento de producto con contenido social." },
  { id: "c-15", kind: "client", name: "Escuela Horizonte", type: "Institución", contactName: "Víctor Peña", email: "direccion@horizonte.edu", phone: "+34 917 332 100", source: "Recomendación", status: "Confirmado", eventType: "Fiesta privada", estimatedValue: 8800, lastContactAt: "2026-05-29", nextActionAt: "2026-06-21", ownerId: "u-3", notes: "Graduación con sonido y barra sin alcohol." }
];

const baseEvents: Omit<EventItem, "taskIds" | "createdAt" | "updatedAt">[] = [
  { id: "e-1", name: "Boda premium Finca La Vega", clientId: "c-1", type: "Boda", status: "En producción", date: "2026-06-20", startTime: "17:30", endTime: "03:00", location: "Finca La Vega, Madrid", venueId: "v-1", guestCount: 180, budget: 28500, serviceIds: ["s-1", "s-4", "s-5", "s-6", "s-12", "s-15"], workerIds: ["w-1", "w-2", "w-3", "w-7", "w-8"], requiredWorkers: 8, providerIds: ["p-1", "p-3"], quoteId: "q-1", ownerId: "u-3", notes: "Falta cerrar refuerzo de camareros y validar timing con finca." },
  { id: "e-2", name: "Convención anual Nexo", clientId: "c-2", type: "Evento corporativo", status: "Confirmado", date: "2026-06-24", startTime: "09:00", endTime: "18:30", location: "Palacio Neptuno, Madrid", venueId: "v-2", guestCount: 260, budget: 18400, serviceIds: ["s-5", "s-6", "s-7", "s-18", "s-20"], workerIds: ["w-4", "w-5", "w-9", "w-14"], requiredWorkers: 6, providerIds: ["p-2"], quoteId: "q-2", ownerId: "u-2", notes: "Cliente pide confirmar microfonía de ponentes." },
  { id: "e-3", name: "Festival Costa Sur barras", clientId: "c-3", type: "Festival", status: "Equipo pendiente", date: "2026-06-27", startTime: "16:00", endTime: "04:00", location: "Recinto Costa Sur, Valencia", venueId: "v-3", guestCount: 4200, budget: 46000, serviceIds: ["s-1", "s-5", "s-6", "s-13", "s-17"], workerIds: ["w-1", "w-2", "w-6", "w-10"], requiredWorkers: 18, providerIds: ["p-4", "p-5"], quoteId: "q-3", ownerId: "u-1", notes: "Urgente asignar 14 perfiles de barra y dos jefes de turno." },
  { id: "e-4", name: "Afterwork Marea Hotels", clientId: "c-7", type: "Evento corporativo", status: "Listo para ejecutar", date: "2026-06-18", startTime: "19:00", endTime: "00:30", location: "Hotel Marea Gran Vía", venueId: "v-4", guestCount: 150, budget: 24800, serviceIds: ["s-4", "s-7", "s-12", "s-18"], workerIds: ["w-3", "w-4", "w-11", "w-15", "w-18"], requiredWorkers: 5, providerIds: ["p-6"], quoteId: "q-4", ownerId: "u-3", notes: "Briefing final validado con marketing." },
  { id: "e-5", name: "Cata Altamira Sunset", clientId: "c-9", type: "Catering", status: "Confirmado", date: "2026-07-02", startTime: "20:00", endTime: "01:00", location: "Bodega Altamira, Logroño", venueId: "v-5", guestCount: 90, budget: 13200, serviceIds: ["s-11", "s-16", "s-18"], workerIds: ["w-12", "w-13", "w-20"], requiredWorkers: 4, providerIds: ["p-7"], quoteId: "q-5", ownerId: "u-3", notes: "Maridaje cerrado, falta transporte de mobiliario." },
  { id: "e-6", name: "Lanzamiento TechNova", clientId: "c-12", type: "Evento corporativo", status: "En producción", date: "2026-07-04", startTime: "18:00", endTime: "23:00", location: "Espacio Loom Salamanca", venueId: "v-2", guestCount: 210, budget: 17500, serviceIds: ["s-4", "s-5", "s-7", "s-10", "s-18"], workerIds: ["w-5", "w-8", "w-14", "w-19"], requiredWorkers: 6, providerIds: ["p-1", "p-8"], quoteId: "q-6", ownerId: "u-2", notes: "Cliente quiere prueba de plataforma 360 antes del evento." },
  { id: "e-7", name: "Graduación Escuela Horizonte", clientId: "c-15", type: "Fiesta privada", status: "Confirmado", date: "2026-06-21", startTime: "18:00", endTime: "23:30", location: "Campus Horizonte", venueId: "v-2", guestCount: 320, budget: 8800, serviceIds: ["s-5", "s-12", "s-17"], workerIds: ["w-6", "w-7", "w-16"], requiredWorkers: 7, providerIds: ["p-9"], quoteId: "q-7", ownerId: "u-3", notes: "Barra sin alcohol, refuerzo de accesos pendiente." },
  { id: "e-8", name: "Boda Elena y Sergio", clientId: "c-11", type: "Boda", status: "En presupuesto", date: "2026-09-12", startTime: "18:00", endTime: "03:30", location: "Casa Rural Los Olivos", venueId: "v-1", guestCount: 140, budget: 26500, serviceIds: ["s-4", "s-8", "s-10", "s-12", "s-15"], workerIds: [], requiredWorkers: 7, providerIds: ["p-3"], quoteId: "q-8", ownerId: "u-2", notes: "Pendiente aprobación de versión 2." },
  { id: "e-9", name: "Fiesta privada El Plantío", clientId: "c-8", type: "Fiesta privada", status: "Lead", date: "2026-07-11", startTime: "21:00", endTime: "04:00", location: "El Plantío, Madrid", venueId: "v-4", guestCount: 85, budget: 9800, serviceIds: ["s-1", "s-4", "s-12"], workerIds: [], requiredWorkers: 5, providerIds: [], quoteId: "q-9", ownerId: "u-2", notes: "Lead nuevo, llamada pendiente hoy." },
  { id: "e-10", name: "Festival Valdemar", clientId: "c-10", type: "Festival", status: "En presupuesto", date: "2026-08-08", startTime: "17:00", endTime: "03:00", location: "Plaza Mayor Valdemar", venueId: "v-3", guestCount: 3000, budget: 39000, serviceIds: ["s-5", "s-6", "s-13", "s-17", "s-19"], workerIds: [], requiredWorkers: 16, providerIds: ["p-4"], quoteId: "q-10", ownerId: "u-1", notes: "Necesita desglose por fases para contratación pública." },
  { id: "e-11", name: "Evento musical Prisma Live", clientId: "c-6", type: "Evento musical", status: "Negociación", date: "2026-07-18", startTime: "20:00", endTime: "02:00", location: "La Riviera, Madrid", venueId: "v-2", guestCount: 900, budget: 31000, serviceIds: ["s-5", "s-6", "s-19"], workerIds: ["w-8", "w-17"], requiredWorkers: 8, providerIds: ["p-1", "p-2"], quoteId: "q-11", ownerId: "u-1", notes: "Pendiente rider definitivo del artista." },
  { id: "e-12", name: "Boda Laura Benítez", clientId: "c-4", type: "Boda", status: "En presupuesto", date: "2026-10-03", startTime: "17:00", endTime: "03:00", location: "Finca Las Jaras", venueId: "v-1", guestCount: 160, budget: 22000, serviceIds: ["s-1", "s-4", "s-10", "s-12"], workerIds: [], requiredWorkers: 8, providerIds: [], quoteId: "q-12", ownerId: "u-2", notes: "Preparar paquete premium y opción básica." },
  { id: "e-13", name: "Open day Casa Los Olivos", clientId: "c-13", type: "Boda", status: "Contactado", date: "2026-07-06", startTime: "11:00", endTime: "19:00", location: "Casa Rural Los Olivos", venueId: "v-5", guestCount: 75, budget: 20500, serviceIds: ["s-7", "s-15", "s-18"], workerIds: ["w-21"], requiredWorkers: 4, providerIds: ["p-6"], ownerId: "u-3", notes: "Propuesta de colaboración anual." },
  { id: "e-14", name: "Aura Beauty Product Night", clientId: "c-14", type: "Evento corporativo", status: "Lead", date: "2026-07-22", startTime: "19:30", endTime: "00:00", location: "Galería Orfila", venueId: "v-2", guestCount: 120, budget: 14200, serviceIds: ["s-7", "s-9", "s-10", "s-14"], workerIds: [], requiredWorkers: 4, providerIds: [], ownerId: "u-2", notes: "Cliente sin seguimiento desde entrada web." },
  { id: "e-15", name: "Barra privada La Moraleja", clientId: "c-8", type: "Barra", status: "Presupuesto enviado", date: "2026-07-26", startTime: "20:00", endTime: "03:00", location: "La Moraleja", venueId: "v-4", guestCount: 110, budget: 7600, serviceIds: ["s-1", "s-12"], workerIds: ["w-22"], requiredWorkers: 5, providerIds: [], ownerId: "u-2", notes: "Presupuesto pendiente de respuesta." },
  { id: "e-16", name: "Cena directivos Marea", clientId: "c-7", type: "Catering", status: "Finalizado", date: "2026-06-05", startTime: "20:30", endTime: "00:30", location: "Hotel Marea Rooftop", venueId: "v-4", guestCount: 42, budget: 9400, serviceIds: ["s-11", "s-18"], workerIds: ["w-12", "w-23"], requiredWorkers: 2, providerIds: ["p-7"], ownerId: "u-3", notes: "Post-evento pendiente de enviar fotos." },
  { id: "e-17", name: "Cocktail Nexo Partners", clientId: "c-2", type: "Evento corporativo", status: "Facturado", date: "2026-05-22", startTime: "19:00", endTime: "23:00", location: "Nexo HQ", venueId: "v-2", guestCount: 115, budget: 11800, serviceIds: ["s-1", "s-7", "s-18"], workerIds: ["w-2", "w-4", "w-24"], requiredWorkers: 3, providerIds: ["p-6"], ownerId: "u-2", notes: "Cliente satisfecho, oportunidad Q4." },
  { id: "e-18", name: "Boda íntima Sierra Norte", clientId: "c-5", type: "Boda", status: "Confirmado", date: "2026-08-29", startTime: "18:30", endTime: "02:00", location: "Sierra Norte", venueId: "v-1", guestCount: 95, budget: 15400, serviceIds: ["s-4", "s-12", "s-16"], workerIds: ["w-11", "w-25"], requiredWorkers: 4, providerIds: ["p-3"], ownerId: "u-3", notes: "Música en vivo para ceremonia y DJ tarde." },
  { id: "e-19", name: "Summer Brand Party", clientId: "c-6", type: "Fiesta privada", status: "Cancelado", date: "2026-06-30", startTime: "21:00", endTime: "04:00", location: "Terraza Chamartín", venueId: "v-4", guestCount: 230, budget: 16800, serviceIds: ["s-4", "s-9", "s-12"], workerIds: [], requiredWorkers: 6, providerIds: [], ownerId: "u-1", notes: "Cancelado por cambio de venue." },
  { id: "e-20", name: "Gala Mediterránea", clientId: "c-3", type: "Evento corporativo", status: "Equipo pendiente", date: "2026-06-16", startTime: "18:00", endTime: "01:00", location: "Museo Marítimo", venueId: "v-3", guestCount: 380, budget: 33500, serviceIds: ["s-1", "s-5", "s-6", "s-18", "s-20"], workerIds: ["w-1", "w-4", "w-8"], requiredWorkers: 12, providerIds: ["p-2", "p-5"], ownerId: "u-3", notes: "Evento en menos de 7 días con tareas abiertas." }
];

export const events: EventItem[] = baseEvents.map((event, index) => ({
  ...event,
  taskIds: [`t-${index + 1}`, `t-${index + 21}`].filter((taskId) => Number(taskId.slice(2)) <= 30),
  createdAt: "2026-05-20",
  updatedAt: "2026-06-12"
}));

export const workers: Worker[] = [
  "Ana Molina|Camarero|Madrid|Disponible|Completa|26|4.8",
  "David Ortega|Camarero|Madrid|Preferente|Fines de semana|28|4.9",
  "Sara Cuevas|Jefe de sala|Madrid|Disponible|Completa|42|4.7",
  "Iván Lozano|Fotógrafo|Madrid|Ocupado|Parcial|55|4.6",
  "Miriam Valle|Coordinador|Madrid|Disponible|Completa|48|4.9",
  "Óscar Gil|Personal de barra|Valencia|Disponible|Fines de semana|24|4.5",
  "Nerea Campos|Camarero|Madrid|Pendiente documentación|Parcial|24|4.1",
  "Hugo Serrano|Técnico de sonido|Madrid|Disponible|Completa|46|4.8",
  "Paula Nieto|Azafato/a|Madrid|Disponible|Parcial|25|4.4",
  "Alberto Ríos|Personal de barra|Valencia|Disponible|Completa|25|4.6",
  "Celia Bravo|DJ|Madrid|Ocupado|Fines de semana|70|4.8",
  "Tomás Vidal|Sumiller|Logroño|Disponible|Parcial|58|4.9",
  "Inés Ferrer|Músico|Logroño|Disponible|Fines de semana|65|4.7",
  "Marcos Peña|Videógrafo|Madrid|Disponible|Parcial|60|4.5",
  "Julia Herrera|Cocinero|Madrid|Disponible|Completa|34|4.7",
  "Sergio Blasco|Montador|Madrid|Pendiente documentación|Completa|27|4.0",
  "Raúl Medina|Técnico de iluminación|Madrid|Disponible|Completa|44|4.6",
  "Andrea Pons|Animador|Madrid|Disponible|Parcial|36|4.5",
  "Lola Suárez|Operador 360|Madrid|Disponible|Fines de semana|34|4.6",
  "Bruno Soria|Cocinero|Logroño|Disponible|Parcial|32|4.3",
  "Alicia Pastor|Decorador|Toledo|Disponible|Parcial|45|4.7",
  "Diego Molina|Personal de barra|Madrid|Disponible|Fines de semana|24|4.4",
  "Vera León|Camarero|Madrid|Inactivo|No disponible|23|3.9",
  "Pablo Cid|Fotógrafo|Madrid|Disponible|Parcial|52|4.6",
  "Eva Román|DJ|Madrid|Preferente|Fines de semana|74|4.9"
].map((row, index) => {
  const [name, primaryRole, city, status, availability, rate, rating] = row.split("|");
  return {
    id: `w-${index + 1}`,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@staff.njevents.es`,
    phone: `+34 6${index + 10} ${200 + index} ${500 + index}`,
    city,
    primaryRole,
    secondaryRoles: primaryRole === "Camarero" ? ["Personal de barra", "Montador"] : ["Coordinador", "Personal auxiliar"],
    status,
    availability,
    hourlyRate: Number(rate),
    rating: Number(rating),
    documentsStatus: status === "Pendiente documentación" ? "Incompleta" : "Validada",
    experience: index % 3 === 0 ? "Más de 5 años en eventos premium y bodas" : index % 3 === 1 ? "Experiencia sólida en servicios de barra y eventos corporativos" : "Perfil polivalente para montaje, sala y apoyo operativo",
    hasCar: index % 2 === 0,
    strengths: primaryRole === "Camarero" ? ["Trato al cliente", "Ritmo de servicio"] : ["Puntualidad", "Resolución"],
    weaknesses: status === "Pendiente documentación" ? ["Documentación pendiente"] : ["Requiere briefing detallado"],
    workStyle: primaryRole === "Camarero" ? "Ágil, correcto y orientado a sala" : "Autónomo y coordinado con producción",
    notes: "Perfil operativo con experiencia en eventos sociales y corporativos."
  };
});

export const providers: Provider[] = [
  { id: "p-1", name: "Blackline Sound", category: "Sonido", contact: "Mario Vega", email: "ops@blackline.es", phone: "+34 910 300 111", city: "Madrid", services: ["PA", "Microfonía", "Técnicos"], status: "Confirmado", rating: 4.8, averageCost: 2800, eventIds: ["e-1", "e-6"], notes: "Partner técnico premium." },
  { id: "p-2", name: "Luma Pro Lighting", category: "Iluminación", contact: "Carmen Díaz", email: "hola@lumapro.es", phone: "+34 910 300 112", city: "Madrid", services: ["Iluminación", "Control"], status: "Pendiente", rating: 4.6, averageCost: 2300, eventIds: ["e-2", "e-20"], notes: "Confirmar disponibilidad." },
  { id: "p-3", name: "Finca Partners Decor", category: "Decoración", contact: "Belén Mora", email: "decor@fincapartners.es", phone: "+34 910 300 113", city: "Madrid", services: ["Flor", "Mobiliario"], status: "Confirmado", rating: 4.7, averageCost: 1800, eventIds: ["e-1", "e-18"], notes: "Buena ejecución en bodas." },
  { id: "p-4", name: "Barras Norte", category: "Barras", contact: "Álvaro Torres", email: "ops@barrasnorte.es", phone: "+34 910 300 114", city: "Valencia", services: ["Barras", "Stock"], status: "Pendiente", rating: 4.3, averageCost: 5200, eventIds: ["e-3", "e-10"], notes: "Necesita forecast de consumos." },
  { id: "p-5", name: "Seguridad Prisma", category: "Seguridad", contact: "Noelia Cruz", email: "noelia@segprisma.es", phone: "+34 910 300 115", city: "Valencia", services: ["Control accesos"], status: "Confirmado", rating: 4.4, averageCost: 1700, eventIds: ["e-3", "e-20"], notes: "Documentación al día." },
  { id: "p-6", name: "Catering Ámbar", category: "Catering", contact: "Luis Prieto", email: "eventos@ambar.es", phone: "+34 910 300 116", city: "Madrid", services: ["Cocktail", "Menús"], status: "Confirmado", rating: 4.6, averageCost: 4100, eventIds: ["e-4", "e-17"], notes: "Muy fiable." },
  { id: "p-7", name: "Rioja Wine Crew", category: "Sumillería", contact: "Teresa Barco", email: "crew@riojawine.es", phone: "+34 910 300 117", city: "Logroño", services: ["Catas", "Sumiller"], status: "Confirmado", rating: 4.9, averageCost: 1200, eventIds: ["e-5", "e-16"], notes: "Excelente trato al cliente." },
  { id: "p-8", name: "Spin360 Studio", category: "Experiencia", contact: "Guille Font", email: "bookings@spin360.es", phone: "+34 910 300 118", city: "Madrid", services: ["Plataforma 360"], status: "Confirmado", rating: 4.5, averageCost: 850, eventIds: ["e-6"], notes: "Pedir prueba técnica." },
  { id: "p-9", name: "StageGo Transport", category: "Transporte", contact: "Rosa Pardo", email: "rutas@stagego.es", phone: "+34 910 300 119", city: "Madrid", services: ["Furgonetas", "Montaje"], status: "Pendiente", rating: 4.2, averageCost: 950, eventIds: ["e-7"], notes: "Confirmar horario de carga." },
  { id: "p-10", name: "Frame Films", category: "Fotografía/vídeo", contact: "Dani Valls", email: "hello@framefilms.es", phone: "+34 910 300 120", city: "Madrid", services: ["Foto", "Vídeo"], status: "Activo", rating: 4.7, averageCost: 1600, eventIds: ["e-8"], notes: "Disponible para bodas premium." }
];

const quoteLines = (serviceIds: string[]) => serviceIds.map((serviceId, index) => ({ serviceId, quantity: index % 2 === 0 ? 1 : 4, unitPrice: services.find((service) => service.id === serviceId)?.basePrice ?? 500 }));
export const quotes: Quote[] = events.slice(0, 12).map((event, index) => {
  const lines = quoteLines(event.serviceIds);
  const subtotal = Math.round(event.budget / 1.21);
  const discount = index % 3 === 0 ? 900 : 0;
  const tax = Math.round((subtotal - discount) * 0.21);
  return {
    id: `q-${index + 1}`,
    clientId: event.clientId,
    eventId: event.id,
    status: ["Aceptado", "Enviado", "Visto", "Borrador", "Aceptado", "Enviado", "Aceptado", "Visto", "Enviado", "Borrador", "Rechazado", "Caducado"][index],
    version: index % 3 + 1,
    validUntil: `2026-06-${18 + index}`,
    subtotal,
    discount,
    tax,
    total: subtotal - discount + tax,
    lines,
    notes: "Propuesta simulada con servicios, costes, descuentos e IVA preparada para convertir en PDF."
  };
});

const taskTitles = [
  "Confirmar timing con cliente", "Asignar camareros pendientes", "Cerrar proveedor de iluminación", "Enviar versión final de presupuesto", "Validar documentación de trabajadores", "Preparar briefing operativo", "Revisar rider técnico", "Confirmar transporte de material", "Cerrar menú con catering", "Enviar contrato para firma"
];
export const tasks: Task[] = Array.from({ length: 30 }, (_, index) => {
  const event = events[index % events.length];
  const status = ["Pendiente", "En curso", "Bloqueada", "Completada"][index % 4] as Task["status"];
  return {
    id: `t-${index + 1}`,
    title: taskTitles[index % taskTitles.length],
    description: "Tarea operativa generada para seguimiento de producción.",
    status,
    priority: (["Alta", "Media", "Baja"] as const)[index % 3],
    dueDate: `2026-06-${12 + (index % 16)}`,
    ownerId: users[index % users.length].id,
    eventId: event.id,
    category: ["Cliente", "Presupuesto", "Producción", "Personal", "Proveedores", "Documentación", "Facturación", "Post-evento"][index % 8]
  };
});

export const documents: DocumentItem[] = [
  { id: "d-1", name: "Contrato Boda Finca La Vega", type: "Contrato", status: "Confirmado", eventId: "e-1", ownerId: "u-5", createdAt: "2026-06-02" },
  { id: "d-2", name: "Briefing producción Costa Sur", type: "Briefing", status: "Pendiente", eventId: "e-3", ownerId: "u-3", createdAt: "2026-06-08" },
  { id: "d-3", name: "Presupuesto Nexo v2", type: "Presupuesto PDF", status: "Enviado", eventId: "e-2", ownerId: "u-2", createdAt: "2026-06-07" },
  { id: "d-4", name: "Factura Cocktail Nexo", type: "Factura", status: "Facturado", eventId: "e-17", ownerId: "u-5", createdAt: "2026-05-24" },
  { id: "d-5", name: "Dossier cliente Marea", type: "Dossier", status: "Confirmado", clientId: "c-7", ownerId: "u-2", createdAt: "2026-06-01" },
  { id: "d-6", name: "Documentación Nerea Campos", type: "Documentación trabajador", status: "Pendiente", workerId: "w-7", ownerId: "u-4", createdAt: "2026-06-10" },
  { id: "d-7", name: "Permisos Festival Valdemar", type: "Permisos", status: "Borrador", eventId: "e-10", ownerId: "u-1", createdAt: "2026-06-11" },
  { id: "d-8", name: "Briefing TechNova", type: "Briefing", status: "Confirmado", eventId: "e-6", ownerId: "u-2", createdAt: "2026-06-09" },
  { id: "d-9", name: "Contrato proveedores iluminación", type: "Contrato proveedor", status: "Pendiente", eventId: "e-20", ownerId: "u-3", createdAt: "2026-06-12" },
  { id: "d-10", name: "Resumen post-evento Marea", type: "Post-evento", status: "Completada", eventId: "e-16", ownerId: "u-3", createdAt: "2026-06-06" }
];

export const venueWorkerPreferences: VenueWorkerPreference[] = [
  { id: "pref-1", venueId: "v-1", workerId: "w-1", type: "Preferido", reason: "Excelente trato con invitados de boda", notes: "La finca lo pide siempre que esté disponible.", createdAt: "2026-05-18" },
  { id: "pref-2", venueId: "v-1", workerId: "w-7", type: "No recomendado", reason: "Documentación incompleta y retraso anterior", notes: "No asignar hasta regularizar documentación.", createdAt: "2026-06-03" },
  { id: "pref-3", venueId: "v-3", workerId: "w-6", type: "Preferido", reason: "Muy buen rendimiento en barras de festival", notes: "Encaja bien con turnos largos.", createdAt: "2026-05-28" },
  { id: "pref-4", venueId: "v-3", workerId: "w-16", type: "No recomendado", reason: "No funcionó con el equipo de montaje local", notes: "Evitar en Costa Sur salvo necesidad.", createdAt: "2026-06-08" },
  { id: "pref-5", venueId: "v-4", workerId: "w-3", type: "Preferido", reason: "Jefatura de sala impecable con cliente recurrente", notes: "Prioridad alta para Marea.", createdAt: "2026-05-30" }
];

export const serviceReports: ServiceReport[] = [
  {
    id: "r-1",
    eventId: "e-4",
    venueId: "v-4",
    date: "2026-06-18",
    workerEntries: [
      { workerId: "w-3", startTime: "18:00", endTime: "01:00", smoked: false, lateMinutes: 0, rating: 5, incidents: [], internalComments: "Coordinó sala y barra con mucha solvencia." },
      { workerId: "w-11", startTime: "19:00", endTime: "00:30", smoked: false, lateMinutes: 0, rating: 4, incidents: [], internalComments: "Buena adaptación al briefing musical." },
      { workerId: "w-18", startTime: "18:30", endTime: "00:30", smoked: true, lateMinutes: 0, rating: 4, incidents: ["Pausa para fumar no comunicada"], internalComments: "Buen trato, recordar política de pausas." }
    ],
    incidents: ["Pausa no comunicada de animación"],
    generalNotes: "Servicio resuelto con buena percepción del cliente.",
    createdBy: "u-3",
    createdAt: "2026-06-19"
  },
  {
    id: "r-2",
    eventId: "e-16",
    venueId: "v-4",
    date: "2026-06-05",
    workerEntries: [
      { workerId: "w-12", startTime: "19:30", endTime: "00:45", smoked: false, lateMinutes: 0, rating: 5, incidents: [], internalComments: "Cata excelente, cliente pide repetir." },
      { workerId: "w-23", startTime: "19:45", endTime: "00:30", smoked: false, lateMinutes: 12, rating: 3, incidents: ["Llegada tarde"], internalComments: "Correcta durante servicio, controlar puntualidad." }
    ],
    incidents: ["Llegada tarde de apoyo de sala"],
    generalNotes: "Cena finalizada correctamente; pendiente envío de fotos.",
    createdBy: "u-3",
    createdAt: "2026-06-06"
  },
  {
    id: "r-3",
    eventId: "e-1",
    venueId: "v-1",
    date: "2026-06-20",
    workerEntries: [
      { workerId: "w-1", startTime: "16:30", endTime: "03:15", smoked: false, lateMinutes: 0, rating: 5, incidents: [], internalComments: "Muy buena actitud y manejo de invitados." },
      { workerId: "w-2", startTime: "16:30", endTime: "03:15", smoked: false, lateMinutes: 0, rating: 5, incidents: [], internalComments: "Servicio de barra rápido y ordenado." },
      { workerId: "w-7", startTime: "17:10", endTime: "02:45", smoked: true, lateMinutes: 20, rating: 2, incidents: ["Llegada tarde", "Documentación pendiente"], internalComments: "No repetir en Finca La Vega hasta revisar." }
    ],
    incidents: ["Retraso de camarero y documentación pendiente"],
    generalNotes: "Informe previo de seguimiento para evento crítico.",
    createdBy: "u-3",
    createdAt: "2026-06-12"
  }
];

export const urgencies: Urgency[] = [
  {
    id: "urg-1",
    venueId: "v-3",
    eventId: "e-20",
    type: "Falta personal",
    message: "Gala Mediterránea necesita refuerzo urgente de camareros esta semana.",
    targetRoles: ["Admin", "Gestión", "Dirección", "Camarero"],
    status: "Respondida",
    responses: [
      { workerId: "w-1", response: "Sí, puedo ir", comment: "Disponible desde las 18:00.", respondedAt: "2026-06-12T11:20:00" },
      { workerId: "w-2", response: "Sí, puedo ir", comment: "Puedo cubrir barra.", respondedAt: "2026-06-12T11:32:00" },
      { workerId: "w-7", response: "No puedo ir", comment: "Tengo otro compromiso.", respondedAt: "2026-06-12T12:05:00" }
    ],
    createdBy: "u-3",
    createdAt: "2026-06-12"
  },
  {
    id: "urg-2",
    venueId: "v-1",
    eventId: "e-1",
    type: "Aviso camareros",
    message: "Briefing obligatorio de uniforme y puntualidad para Finca La Vega.",
    targetRoles: ["Camarero"],
    status: "Pendiente",
    responses: [],
    createdBy: "u-3",
    createdAt: "2026-06-12"
  },
  {
    id: "urg-3",
    venueId: "v-4",
    eventId: "e-4",
    type: "Cliente recurrente",
    message: "Marea Hotels solicita confirmar equipo preferente antes del cierre del día.",
    targetRoles: ["Gestión", "Dirección"],
    status: "Vista",
    responses: [],
    createdBy: "u-1",
    createdAt: "2026-06-11"
  }
];

export const activity: ActivityLog[] = Array.from({ length: 18 }, (_, index) => {
  const event = events[index % events.length];
  return {
    id: `a-${index + 1}`,
    title: [
      "Presupuesto actualizado",
      "Cliente contactado por WhatsApp",
      "Equipo operativo revisado",
      "Proveedor pendiente de confirmación",
      "Checklist de producción actualizado",
      "Documento añadido al expediente"
    ][index % 6],
    actor: users[index % users.length].name,
    date: `2026-06-${12 - (index % 8)}`,
    entityType: index % 2 === 0 ? "event" : "client",
    entityId: index % 2 === 0 ? event.id : event.clientId
  };
});

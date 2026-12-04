import { DEMO_PROVIDERS, getDemoProvider } from "./providers";
import { PERSONAS } from "./seed";
import type { Persona, ProviderProfile, SimulationState } from "./types";

export function getProviderProfile(state: SimulationState, providerId: string): ProviderProfile | undefined {
  const saved = state.providerProfiles.find(profile => profile.providerId === providerId);
  if (saved) return saved;
  const base = getDemoProvider(providerId);
  if (!base) return undefined;
  return {
    providerId: base.id, displayName: base.name, bio: base.intro, area: base.area, visibility: "Hidden",
    services: base.services.map((service, index) => ({
      id: `${base.id}-service-${index + 1}`, name: service.name, category: base.category,
      description: service.description, price: service.price,
      priceType: service.price.toLowerCase().includes("from") ? "Starting from" : service.price.toLowerCase().includes("negotiable") ? "Negotiable" : service.price.toLowerCase().includes("depends on service") ? "Depends on service" : "Fixed",
      mode: service.mode, available: service.available,
    })), updatedAt: "Demo seed",
  };
}

export function getProviderDashboardSummary(state: SimulationState, persona: Persona) {
  const profile = getProviderProfile(state, persona.id);
  const applications = state.applications.filter(item => item.providerId === persona.id);
  const bookings = state.bookings.filter(item => item.providerId === persona.id);
  const notices = state.notices.filter(item => item.recipientId === persona.id);
  const applicationIds = new Set(state.applications.filter(item => item.providerId === persona.id).map(item => item.id));
  const unreadMessages = state.messages.filter(message => {
    const belongsToBooking = !!message.bookingId && bookings.some(booking => booking.id === message.bookingId);
    const belongsToApplication = !!message.applicationId && applicationIds.has(message.applicationId);
    const incoming = message.senderId ? message.senderId !== persona.id : message.sender !== persona.name;
    return (belongsToBooking || belongsToApplication) && incoming && !(message.readBy ?? []).includes(persona.id);
  }).length;
  const activity = state.activity.filter(item => item.actorId === persona.id ||
    (item.kind === "Requirement created" && applications.some(app => app.requirementId === item.relatedId)));
  const recordedApplicationIds = new Set(activity.filter(item => item.kind === "Application submitted").map(item => item.relatedId));
  for (const application of applications) {
    if (!recordedApplicationIds.has(application.requirementId)) {
      const requirement = state.requirements.find(item => item.id === application.requirementId);
      activity.push({ id: `seed-activity-${application.id}`, actorId: persona.id, kind: "Application submitted", title: "Application submitted", detail: requirement?.title ?? "Demo requirement", createdAt: "2026-12-02T00:00:00.000Z", relatedId: application.requirementId });
    }
  }
  return {
    openRequirements: state.requirements.filter(item => item.status === "Open").length,
    applications: applications.length,
    activeBookings: bookings.filter(item => !["Cancelled", "Completed"].includes(item.status)).length,
    visibility: profile?.visibility ?? "Hidden", profile, applicationsList: applications,
    bookings, unreadNotices: notices.filter(item => !item.read).length, unreadMessages, activity,
    availableServices: profile?.services.filter(item => item.available).length ?? 0,
  };
}

export function getHirerDashboardSummary(state: SimulationState, persona: Persona) {
  const requirements = state.requirements.filter(item => item.owner === persona.id);
  const requirementIds = new Set(requirements.map(item => item.id));
  const applications = state.applications.filter(item => requirementIds.has(item.requirementId));
  const bookings = state.bookings.filter(item => item.hirerId === persona.id);
  const notices = state.notices.filter(item => item.recipientId === persona.id);
  const bookingIds = new Set(bookings.map(item => item.id));
  const applicationIds = new Set(state.applications.filter(item => item.providerId === persona.id || requirementIds.has(item.requirementId)).map(item => item.id));
  const unreadMessages = state.messages.filter(message => {
    const belongsToBooking = !!message.bookingId && bookingIds.has(message.bookingId);
    const belongsToApplication = !!message.applicationId && applicationIds.has(message.applicationId);
    const incoming = message.senderId ? message.senderId !== persona.id : message.sender !== persona.name;
    return (belongsToBooking || belongsToApplication) && incoming && !(message.readBy ?? []).includes(persona.id);
  }).length;
  const activity = state.activity.filter(item => item.actorId === persona.id || (item.kind === "Application submitted" && requirementIds.has(item.relatedId)));
  const recordedRequirementIds = new Set(activity.filter(item => item.kind === "Requirement created").map(item => item.relatedId));
  for (const requirement of requirements) {
    if (!recordedRequirementIds.has(requirement.id)) activity.push({ id: `seed-activity-${requirement.id}`, actorId: persona.id, kind: "Requirement created", title: "Requirement available", detail: requirement.title, createdAt: "2026-12-02T00:00:00.000Z", relatedId: requirement.id });
  }
  const recordedApplicationIds = new Set(activity.filter(item => item.kind === "Application submitted").map(item => item.relatedId));
  for (const application of applications) {
    if (!recordedApplicationIds.has(application.requirementId)) activity.push({ id: `seed-activity-${application.id}`, actorId: application.providerId, kind: "Application submitted", title: "Application received", detail: application.providerName, createdAt: "2026-12-02T00:00:00.000Z", relatedId: application.requirementId });
  }
  return {
    openRequirements: requirements.filter(item => item.status === "Open").length,
    draftRequirements: requirements.filter(item => item.status === "Draft").length,
    applications: applications.length,
    activeBookings: bookings.filter(item => !["Cancelled", "Completed"].includes(item.status)).length,
    unreadMessages, unreadNotices: notices.filter(item => !item.read).length,
    requirements, applicationsList: applications, bookings,
    activity,
  };
}

export function getPublicProviderProfile(state: SimulationState, providerId: string) {
  const base = DEMO_PROVIDERS.find(item => item.id === providerId || item.id === `provider_demo_${providerId.replace(/^p/, "").padStart(2, "0")}`);
  const saved = state.providerProfiles.find(item => item.providerId === (base?.id ?? providerId));
  const profile = getProviderProfile(state, base?.id ?? providerId);
  if (!base || !profile || profile.visibility !== "Visible") return undefined;
  const firstService = profile.services[0];
  return { ...base, name: profile.displayName, intro: profile.bio, area: profile.area,
    category: firstService?.category ?? base.category,
    service: firstService?.name ?? base.service,
    priceLabel: firstService ? (firstService.priceType === "Negotiable" ? "Negotiable" : firstService.price) : "Not listed",
    price: firstService ? Number((firstService.price.match(/[0-9]+(?:\.[0-9]+)?/) || ["0"])[0]) : 0,
    available: profile.services.some(item => item.available),
    services: profile.services.map(item => ({ name: item.name, description: item.description, price: item.price, mode: item.mode, available: item.available })) };
}

export function personaName(id: string) { return PERSONAS.find(item => item.id === id)?.name ?? "Demo participant"; }


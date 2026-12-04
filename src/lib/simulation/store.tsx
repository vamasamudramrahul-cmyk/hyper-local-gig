"use client";
import React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { initialState, PERSONAS } from "./seed";
import { getBookingNoticeRecipients, hasBookingNotificationChange } from "./booking-notifications";
import type { Booking, Persona, ProviderProfile, SimulationState } from "./types";

const KEY = "lohyra.simulation.v1";
type SimulationContextValue = {
  state: SimulationState;
  ready: boolean;
  activePersona: Persona | undefined;
  selectPersona: (id: string) => void;
  reset: () => void;
  createRequirement: (input: { title: string; category: string; description: string; locality: string; budget: string }) => void;
  apply: (requirementId: string, message: string) => void;
  updateBooking: (id: string, fn: (booking: Booking) => Booking) => void;
  saveProviderProfile: (profile: ProviderProfile) => void;
  update: (fn: (current: SimulationState) => SimulationState) => void;
};

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function normalizeSimulationState(value: unknown): SimulationState {
  if (!value || typeof value !== "object" || (value as SimulationState).version !== 1) return initialState;
  const raw = value as Partial<SimulationState>;
  const validPersonaIds = new Set(PERSONAS.map(persona => persona.id));
  return {
    ...initialState,
    ...raw,
    activePersonaId: raw.activePersonaId && validPersonaIds.has(raw.activePersonaId) ? raw.activePersonaId : null,
    reviews: Array.isArray(raw.reviews) ? raw.reviews.filter(item => !!item && typeof item.bookingId === "string" && !["BK-DEMO-001", "BK-DEMO-002"].includes(item.bookingId) && typeof item.authorId === "string" && typeof item.subjectId === "string" && typeof item.text === "string").map(item => ({ ...item, rating: typeof item.rating === "number" && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 ? item.rating : undefined, moderationStatus: item.moderationStatus ?? "Pending" })) : [],
    // Migrate the former single sample requirement to the workbook's reviewed Draft dataset.
    // Preserve user-created requirements and unrelated existing simulation records.
    requirements: Array.isArray(raw.requirements)
      ? [...initialState.requirements.filter(seed => !raw.requirements!.some(item => item.id === seed.id)), ...raw.requirements.filter(item => item.id !== "REQ-DEMO-001")]
      : initialState.requirements,
    applications: Array.isArray(raw.applications) ? raw.applications.filter(item => item.id !== "APP-DEMO-001" && item.requirementId !== "REQ-DEMO-001") : initialState.applications,
    // The previous sample bookings belonged to the retired Hirer seed personas; do not silently
    // reassign those fictional relationships to the workbook's new Hirers.
    bookings: Array.isArray(raw.bookings) ? raw.bookings.filter(item => !["BK-DEMO-001", "BK-DEMO-002"].includes(item.id)) : initialState.bookings,
    messages: Array.isArray(raw.messages) ? raw.messages.filter(item => !["BK-DEMO-001", "BK-DEMO-002"].includes(item.bookingId ?? "") && item.applicationId !== "APP-DEMO-001") : initialState.messages,
    messageReports: Array.isArray(raw.messageReports) ? raw.messageReports.filter(item => item.messageId !== "MSG-001") : [],
    // Records without explicit ownership are discarded rather than exposed to every persona.
    notices: Array.isArray(raw.notices) ? raw.notices.filter(notice => !!notice && typeof notice.recipientId === "string" && notice.id !== "N-001") : initialState.notices,
    safety: Array.isArray(raw.safety) ? raw.safety.filter(record => !!record && typeof record.ownerId === "string") : initialState.safety,
    moderation: Array.isArray(raw.moderation) ? raw.moderation : initialState.moderation,
    providerProfiles: Array.isArray(raw.providerProfiles) ? [...initialState.providerProfiles.map(seed => raw.providerProfiles!.find(saved => saved.providerId === seed.providerId && saved.sourceWorkbookVersion === "provider-workbook-v1.0-replacement-2026-12-02") ?? seed), ...raw.providerProfiles.filter(saved => saved.sourceWorkbookVersion === "provider-workbook-v1.0-replacement-2026-12-02" && !initialState.providerProfiles.some(seed => seed.providerId === saved.providerId))] : initialState.providerProfiles,
    payments: Array.isArray(raw.payments) ? raw.payments.filter(record => !!record && typeof record.bookingId === "string" && typeof record.reporterId === "string" && !["BK-DEMO-001", "BK-DEMO-002"].includes(record.bookingId)) : initialState.payments,
    disputeCases: Array.isArray(raw.disputeCases) ? raw.disputeCases.filter(record => !!record && typeof record.bookingId === "string" && typeof record.openedBy === "string" && !["BK-DEMO-001", "BK-DEMO-002"].includes(record.bookingId)) : initialState.disputeCases,
    activity: Array.isArray(raw.activity) ? raw.activity.filter(item => item.relatedId !== "REQ-DEMO-001" && item.relatedId !== "BK-DEMO-001" && item.relatedId !== "BK-DEMO-002") : initialState.activity,
    adminActions: Array.isArray(raw.adminActions) ? raw.adminActions.filter(item => !!item && typeof item.actorId === "string" && typeof item.targetId === "string") : [],
  };
}

function read(): SimulationState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? normalizeSimulationState(JSON.parse(raw)) : initialState;
  } catch {
    return initialState;
  }
}

function write(next: SimulationState) {
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); }
  catch { /* browser storage may be unavailable; keep this session's in-memory state */ }
}

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SimulationState>(initialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(read());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) { try { setState(event.newValue ? normalizeSimulationState(JSON.parse(event.newValue)) : initialState); } catch { setState(initialState); } }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (current: SimulationState) => SimulationState) => {
    setState(current => {
      const next = normalizeSimulationState(fn(current));
      write(next);
      return next;
    });
  }, []);

  const activePersona = PERSONAS.find(persona => persona.id === state.activePersonaId);
  const selectPersona = useCallback((id: string) => {
    if (!PERSONAS.some(persona => persona.id === id)) return;
    update(current => ({ ...current, activePersonaId: id }));
  }, [update]);
  const reset = useCallback(() => {
    write(initialState);
    setState(initialState);
  }, []);
  const createRequirement = useCallback((input: { title: string; category: string; description: string; locality: string; budget: string }) => {
    update(current => {
      const owner = PERSONAS.find(persona => persona.id === current.activePersonaId);
      if (!owner || owner.role !== "hirer") return current;
      const id = `REQ-${Date.now()}`;
      const createdAt = new Date().toISOString();
      return {
        ...current,
        requirements: [{ ...input, id, owner: owner.id, status: "Open", createdAt: "Just now" }, ...current.requirements],
        notices: [{ id: `N-${Date.now()}`, recipientId: owner.id, title: "Requirement created", body: "Your fictional requirement is available in this demo.", read: false }, ...current.notices],
        activity: [{ id: `EV-${Date.now()}`, actorId: owner.id, kind: "Requirement created", title: "Requirement created", detail: input.title, createdAt, relatedId: id }, ...current.activity],
      };
    });
  }, [update]);
  const apply = useCallback((requirementId: string, message: string) => {
    update(current => {
      if (current.applications.some(application => application.requirementId === requirementId && application.providerId === current.activePersonaId)) return current;
      const persona = PERSONAS.find(item => item.id === current.activePersonaId);
      const requirement = current.requirements.find(item => item.id === requirementId);
      if (!persona || persona.role !== "provider" || !requirement || requirement.status !== "Open") return current;
      return {
        ...current,
        applications: [{ id: `APP-${Date.now()}`, requirementId, providerId: persona.id, providerName: persona.name, message, status: "Submitted" }, ...current.applications],
        notices: [{ id: `N-${Date.now()}`, recipientId: requirement.owner, title: "New application", body: "A fictional provider applied to your requirement.", read: false }, ...current.notices],
        activity: [{ id: `EV-${Date.now()}`, actorId: persona.id, kind: "Application submitted", title: "Application submitted", detail: requirement.title, createdAt: new Date().toISOString(), relatedId: requirementId }, ...current.activity],
      };
    });
  }, [update]);
  const updateBooking = useCallback((id: string, fn: (booking: Booking) => Booking) => {
    update(current => {
      const before = current.bookings.find(item => item.id === id);
      if (!before) return current;
      const after = fn(before);
      if (after === before) return current;
      const actor = PERSONAS.find(persona => persona.id === current.activePersonaId);
      const changed = hasBookingNotificationChange(before, after);
      if (!changed) return { ...current, bookings: current.bookings.map(item => item.id === id ? after : item) };
      const recipients = getBookingNoticeRecipients(before, actor);
      const title = after.proposal.version !== before.proposal.version ? "Booking proposal updated" : after.proposal.providerApproved !== before.proposal.providerApproved || after.proposal.hirerApproved !== before.proposal.hirerApproved ? "Booking approval updated" : after.status !== before.status ? `Booking ${after.status.toLowerCase()}` : "Booking activity updated";
      const body = `${before.service} · ${id}: ${title}. Review the latest booking details in your demo workspace.`;
      const now = new Date().toISOString();
      const event = { id: `EV-${Date.now()}`, actorId: actor?.id ?? "system_demo", kind: "Booking updated" as const, title, detail: `${before.service} · ${after.status}`, createdAt: now, relatedId: id };
      const notices = recipients.map(recipientId => ({ id: `N-${Date.now()}-${recipientId}`, recipientId, title, body, read: false }));
      return {
        ...current,
        bookings: current.bookings.map(item => item.id === id ? after : item),
        notices: [...notices, ...current.notices],
        activity: [event, ...current.activity],
      };
    });
  }, [update]);

  const saveProviderProfile = useCallback((profile: ProviderProfile) => {
    update(current => ({ ...current, providerProfiles: [...current.providerProfiles.filter(item => item.providerId !== profile.providerId), profile] }));
  }, [update]);

  const value = useMemo(() => ({ state, ready, activePersona, selectPersona, reset, createRequirement, apply, updateBooking, saveProviderProfile, update }),
    [state, ready, activePersona, selectPersona, reset, createRequirement, apply, updateBooking, saveProviderProfile, update]);
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation() {
  const value = useContext(SimulationContext);
  if (!value) throw new Error("useSimulation must be used within SimulationProvider");
  return value;
}

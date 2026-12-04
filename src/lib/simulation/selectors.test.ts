import { describe, expect, it } from "vitest";
import { initialState, PERSONAS } from "./seed";
import { getHirerDashboardSummary, getProviderDashboardSummary } from "./selectors";
import type { SimulationState } from "./types";

function stateWithMessages(messages: SimulationState["messages"]): SimulationState {
  return {
    ...initialState,
    messages,
    requirements: initialState.requirements.map(item => item.id === "REQ-002" ? { ...item, status: "Open" as const } : item),
    applications: [{ id: "APP-DEMO-001", requirementId: "REQ-002", providerId: "provider_demo_01", providerName: "Ananya Rao", message: "Demo application", status: "Submitted" }],
    bookings: [
      { id: "BK-DEMO-001", service: "Home Tuition", providerId: "provider_demo_01", providerName: "Ananya Rao", hirerId: "hirer_demo_01", hirerName: "Sravani Kolli", status: "Awaiting approval", proposal: { version: 1, date: "2026-12-08", start: "10:00", end: "11:00", price: 500, notes: "Demo", providerApproved: false, hirerApproved: false }, history: [] },
      { id: "BK-DEMO-002", service: "Tailoring", providerId: "provider_demo_02", providerName: "Farah Begum", hirerId: "hirer_demo_02", hirerName: "Irfan Siddiqui", status: "Confirmed", proposal: { version: 1, date: "2026-12-09", start: "10:00", end: "11:00", price: 500, notes: "Demo", providerApproved: true, hirerApproved: true }, history: [] },
    ],
  };
}

describe("dashboard unread-message summaries", () => {
  it("counts only incoming unread booking and application messages for a provider", () => {
    const messages: SimulationState["messages"] = [
      { id: "booking-in", bookingId: "BK-DEMO-001", sender: "Sravani Kolli", senderId: "hirer_demo_01", text: "A", time: "demo" },
      { id: "booking-read", bookingId: "BK-DEMO-001", sender: "Sravani Kolli", senderId: "hirer_demo_01", text: "B", time: "demo", readBy: ["provider_demo_01"] },
      { id: "booking-own", bookingId: "BK-DEMO-001", sender: "Ananya Rao", senderId: "provider_demo_01", text: "C", time: "demo", readBy: ["provider_demo_01"] },
      { id: "application-in", applicationId: "APP-DEMO-001", sender: "Sravani Kolli", senderId: "hirer_demo_01", text: "D", time: "demo" },
      { id: "unrelated", bookingId: "BK-DEMO-002", sender: "Irfan Siddiqui", senderId: "hirer_demo_02", text: "E", time: "demo" },
    ];
    const provider = PERSONAS.find(persona => persona.id === "provider_demo_01")!;
    expect(getProviderDashboardSummary(stateWithMessages(messages), provider).unreadMessages).toBe(2);
  });

  it("counts only messages belonging to a hirer's own bookings and requirements", () => {
    const messages: SimulationState["messages"] = [
      { id: "booking-in", bookingId: "BK-DEMO-001", sender: "Ananya Rao", senderId: "provider_demo_01", text: "A", time: "demo" },
      { id: "application-in", applicationId: "APP-DEMO-001", sender: "Ananya Rao", senderId: "provider_demo_01", text: "B", time: "demo" },
      { id: "booking-other", bookingId: "BK-DEMO-002", sender: "Farah Begum", senderId: "provider_demo_02", text: "C", time: "demo" },
      { id: "already-read", bookingId: "BK-DEMO-001", sender: "Ananya Rao", senderId: "provider_demo_01", text: "D", time: "demo", readBy: ["hirer_demo_01"] },
      { id: "own-message", bookingId: "BK-DEMO-001", sender: "Sravani Kolli", senderId: "hirer_demo_01", text: "E", time: "demo", readBy: ["hirer_demo_01"] },
    ];
    const hirer = PERSONAS.find(persona => persona.id === "hirer_demo_01")!;
    expect(getHirerDashboardSummary(stateWithMessages(messages), hirer).unreadMessages).toBe(2);
  });

  it("supports legacy messages without sender IDs using the sender name", () => {
    const messages: SimulationState["messages"] = [
      { id: "legacy-in", bookingId: "BK-DEMO-001", sender: "Sravani Kolli", text: "A", time: "demo" },
    ];
    const provider = PERSONAS.find(persona => persona.id === "provider_demo_01")!;
    expect(getProviderDashboardSummary(stateWithMessages(messages), provider).unreadMessages).toBe(1);
  });
});


import { getPublicProviderProfile } from "./selectors";
import type { ProviderProfile } from "./types";

describe("public provider visibility", () => {
  it("does not expose an unsaved provider profile that defaults to Hidden", () => {
    expect(getPublicProviderProfile(initialState, "provider_demo_01")).toBeUndefined();
  });

  it("exposes a provider only after an explicit Visible profile is saved", () => {
    const profile: ProviderProfile = {
      providerId: "provider_demo_01", displayName: "Ananya Rao", bio: "Demo profile", area: "Kukatpally",
      visibility: "Visible", updatedAt: "demo", services: [{
        id: "service-visible-01", name: "Mathematics tutoring", category: "Home Tuition",
        description: "Demo service", price: "₹400 / session", priceType: "Fixed", mode: "Remote", available: true,
      }],
    };
    const state: SimulationState = { ...initialState, providerProfiles: [profile] };
    expect(getPublicProviderProfile(state, "provider_demo_01")?.name).toBe("Ananya Rao");
  });

  it("hides a previously visible profile immediately after it is switched to Hidden", () => {
    const profile: ProviderProfile = {
      providerId: "provider_demo_01", displayName: "Ananya Rao", bio: "Demo profile", area: "Kukatpally",
      visibility: "Hidden", updatedAt: "demo", services: [{
        id: "service-hidden-01", name: "Mathematics tutoring", category: "Home Tuition",
        description: "Demo service", price: "₹400 / session", priceType: "Fixed", mode: "Remote", available: true,
      }],
    };
    const state: SimulationState = { ...initialState, providerProfiles: [profile] };
    expect(getPublicProviderProfile(state, "provider_demo_01")).toBeUndefined();
  });
});

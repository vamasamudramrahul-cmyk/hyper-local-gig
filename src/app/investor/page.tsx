"use client";
import { useSimulation } from "@/lib/simulation/store";

const sections = [
  { id: "INV-01", title: "Investor overview", body: "LOHYRA is a hyperlocal marketplace concept connecting people seeking local services with women offering their skills. This page is a guided explanation of the simulation, not an investment offer or evidence of commercial performance." },
  { id: "INV-02", title: "Problem context", body: "The product is designed around a practical coordination challenge: people looking for nearby services need a way to discover providers, while women offering skills need a way to present services and respond to local requirements. These are the problem areas the MVP explores; no market-size or demand figures are asserted here." },
  { id: "INV-03", title: "Proposed solution", body: "The simulated marketplace brings together service discovery, provider profiles, hirer requirements, provider applications, direct booking requests, mutually approved booking proposals, conversations and post-service feedback. The two participant journeys are demonstrated separately while sharing one local simulation state." },
  { id: "INV-04", title: "Business model boundaries", body: "The current MVP is a free, simulation-only demonstration. It does not charge users, process payments, hold funds, operate a wallet, or generate revenue. Any future commercial model remains outside this MVP and is not represented as approved or validated." },
  { id: "INV-05", title: "Categories and initial focus", body: "The four approved service categories are Home Tuition, Tailoring, Cooking and Beauty Services. The initial geographic focus is Kukatpally, Hyderabad, together with approved nearby localities. This scope should not be read as citywide coverage." },
  { id: "INV-06", title: "Provider and Hirer journeys", body: "Hirers can explore services, review provider profiles, submit requirements, review applications, agree booking details and record completion or feedback. Providers can manage profiles and services, explore requirements, apply, communicate, agree booking details and declare service completion." },
  { id: "INV-07", title: "Trust and safety boundaries", body: "The demo includes simulated profile review, participant reporting, booking-linked issue cases, trusted contacts, manual check-ins and safety history. Verification and moderation are demonstrations only. SOS does not place calls, dispatch assistance or share live location; no safety outcome is guaranteed." },
  { id: "INV-08", title: "Launch and geographic approach", body: "The MVP is scoped to demonstrate a focused initial locality model: Kukatpally and approved nearby localities, across the four approved categories. No launch date, expansion schedule, provider acquisition target or geographic coverage beyond this scope is claimed." },
  { id: "INV-09", title: "MVP demonstration environment", body: "Use the links below to enter the existing Provider, Hirer and Admin demo journeys. Personas, profiles, listings and activity are fictional. Records are stored in the current browser simulation; there is no database, cross-device synchronization, real authentication, external message delivery or payment processing." },
  { id: "INV-10", title: "Closing overview", body: "LOHYRA currently demonstrates a connected hyperlocal service-marketplace concept within a constrained local simulation. This overview intentionally provides no investor contact form or contact details because no approved destination or contact workflow is configured." },
];

export default function InvestorOverview() {
  const { state } = useSimulation();
  const demoCounts = [
    ["Fictional requirements", state.requirements.length],
    ["Fictional applications", state.applications.length],
    ["Fictional bookings", state.bookings.length],
    ["Fictional messages", state.messages.length],
  ] as const;
  const journeys = [
    ["Hirer journey", "/hirer/dashboard", "Enter the existing Hirer demo experience."],
    ["Provider journey", "/provider/dashboard", "Enter the existing Provider demo experience."],
    ["Admin demonstration", "/admin", "Review simulated reports and moderation records."],
    ["Marketplace discovery", "/explore", "Browse fictional provider and service listings."],
    ["Booking lifecycle", "/hirer/bookings", "Review simulated booking proposals and status."],
    ["Communication", "/communications", "View local demo conversations."],
    ["Safety demonstration", "/safety", "Explore simulated safety records and controls."],
  ];
  return <main className="min-h-screen bg-[#f7f9f8] text-[#192c2e]">
    <header className="bg-[#192c2e] px-5 py-12 text-white"><div className="mx-auto max-w-6xl">
      <a href="/" className="text-sm font-bold text-teal-200">← Back to LOHYRA demo entry</a>
      <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-teal-200">LOHYRA · Investor overview</p>
      <h1 className="mt-3 max-w-4xl text-4xl font-black md:text-5xl">A guided hyperlocal marketplace simulation</h1>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-white/75">A demonstration of local service discovery, provider participation, hirer requirements and booking coordination.</p>
      <span className="mt-5 inline-block rounded-full bg-amber-200 px-3 py-1.5 text-xs font-black text-amber-950">SIMULATION ONLY · FICTIONAL DATA</span>
    </div></header>
    <div className="mx-auto max-w-6xl px-5 py-9">
      <section aria-labelledby="demo-records-title" className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
        <h2 id="demo-records-title" className="font-extrabold text-amber-950">Live demo-record counts — not performance metrics</h2>
        <p className="mt-1 text-sm text-amber-900">These numbers describe mutable fictional records in this browser session. They are not customers, demand, transactions, revenue or traction.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{demoCounts.map(([label,value])=><div key={label} className="rounded-xl border border-amber-200 bg-white p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>)}</div>
      </section>
      <nav aria-label="Investor overview sections" className="mt-7 flex flex-wrap gap-2">{sections.map(s=><a key={s.id} href={`#${s.id}`} className="rounded-full border border-slate-300 bg-white px-3 py-2 text-xs font-bold hover:border-teal-600">{s.id}</a>)}</nav>
      <div className="mt-6 space-y-4">{sections.map((s,i)=><section id={s.id} key={s.id} className="scroll-mt-6 rounded-2xl border bg-white p-6"><div className="flex flex-wrap items-center gap-3"><span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-black text-teal-800">{s.id}</span><span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Section {i+1} of 10</span></div><h2 className="mt-3 text-xl font-black">{s.title}</h2><p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">{s.body}</p></section>)}</div>
      <section className="mt-8" aria-labelledby="demo-journeys-title"><h2 id="demo-journeys-title" className="text-2xl font-black">Explore the demonstration</h2><p className="mt-2 text-sm text-slate-600">These links open existing application experiences; use the persona selector when a demo persona must be selected.</p><div className="mt-4 grid gap-3 md:grid-cols-2">{journeys.map(([title,href,desc])=><a key={href} href={href} className="rounded-2xl border bg-white p-5 hover:border-teal-500"><h3 className="font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p><span className="mt-4 inline-block text-sm font-bold text-teal-700">Open journey →</span></a>)}</div></section>
      <section className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5"><h2 className="font-extrabold text-amber-950">What this demonstration does not prove</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-950"><li>No real customers, providers, demand, revenue, partnerships or traction.</li><li>No real authentication, identity verification, background checks or production security validation.</li><li>No payment processing, external message delivery, push notifications or emergency dispatch.</li><li>Records are fictional and browser-managed; there is no database persistence or cross-device synchronization.</li><li>Counterpart approval is facilitator-controlled simulation, not independent consent.</li></ul></section>
      <footer className="mt-8 flex flex-wrap gap-3 border-t pt-6"><a href="/" className="rounded-xl border bg-white px-4 py-3 text-sm font-bold">Return to demo persona selector</a><a href="/workspace" className="rounded-xl bg-[#192c2e] px-4 py-3 text-sm font-bold text-white">Open demo control centre</a></footer>
    </div>
  </main>;
}

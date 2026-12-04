"use client";
import { useSimulation } from "@/lib/simulation/store";
export function SimulationShell({title,children}:{title:string;children:React.ReactNode}){
 const {activePersona,ready}=useSimulation();
 return <main className="mx-auto max-w-6xl px-4 py-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-teal-700">LOHYRA · SIMULATION</p><h1 className="mt-1 text-3xl font-black">{title}</h1></div><div className="flex items-center gap-2 text-sm"><span className="text-slate-500">{ready?activePersona?.name??"No persona selected":"Loading demo"}</span><a href="/" className="rounded-lg border px-3 py-2 font-semibold">Switch persona</a><a href="/notifications" className="rounded-lg border px-3 py-2 font-semibold">Notifications</a><a href="/workspace" className="rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white">Demo hub</a></div></div><div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Simulation only · Fictional data · No external services or persistent database</div>{children}</main>
}

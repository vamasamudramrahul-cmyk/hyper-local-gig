"use client";
import { useSimulation } from "@/lib/simulation/store";
import { SimulationShell } from "./shell";
import { markAllNoticesRead, markNoticeRead, noticesForPersona } from "@/lib/simulation/scope";

export function NotificationsDemo(){
 const {state,activePersona,update}=useSimulation();
 const notices=noticesForPersona(state.notices,activePersona?.id);
 const unread=notices.filter(notice=>!notice.read).length;
 return <SimulationShell title="Notifications">
  <section className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
   <div><p className="text-sm text-slate-600">Notifications for {activePersona?.name??"the selected demo persona"}</p><p className="mt-1 text-2xl font-black">{unread} <span className="text-sm font-semibold text-slate-500">unread</span></p></div>
   <button type="button" disabled={!unread||!activePersona} onClick={()=>update(current=>({...current,notices:markAllNoticesRead(current.notices,activePersona?.id)}))} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Mark all as read</button>
  </section>
  <div className="space-y-3">{notices.map(notice=><article key={notice.id} className="rounded-xl border bg-white p-4">
   <div className="flex flex-wrap justify-between gap-3"><b>{notice.title}</b><span className={`text-xs font-semibold ${notice.read?"text-slate-500":"text-teal-700"}`}>{notice.read?"Read":"Unread"}</span></div>
   <p className="mt-2 text-sm text-slate-600">{notice.body}</p>
   {!notice.read&&<button type="button" onClick={()=>update(current=>({...current,notices:markNoticeRead(current.notices,notice.id,activePersona?.id)}))} className="mt-3 text-sm font-bold text-teal-700">Mark read</button>}
  </article>)}</div>
  {notices.length===0&&<p className="rounded-xl border bg-white p-4 text-sm text-slate-500">No notifications for this demo persona.</p>}
  <nav aria-label="Notification destinations" className="mt-5 flex flex-wrap gap-3 text-sm font-semibold"><a className="text-teal-700 underline" href="/workspace">Return to demo hub</a>{activePersona?.role==="provider"&&<a className="text-teal-700 underline" href="/provider/dashboard">Provider dashboard</a>}{activePersona?.role==="hirer"&&<a className="text-teal-700 underline" href="/hirer/dashboard">Hirer dashboard</a>}{activePersona?.role==="admin"&&<a className="text-teal-700 underline" href="/admin">Admin control centre</a>}</nav>
 </SimulationShell>;
}

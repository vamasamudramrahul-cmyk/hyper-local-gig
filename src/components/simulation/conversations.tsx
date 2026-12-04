"use client";
import { useMemo, useState } from "react";
import { useSimulation } from "@/lib/simulation/store";
import { SimulationShell } from "./shell";

export function ConversationsDemo() {
  const { state, activePersona, update } = useSimulation();
  const [threadKey, setThreadKey] = useState("");
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<{ name: string; type: "image" | "application/pdf"; dataUrl: string; size: number } | undefined>();
  const [reporting, setReporting] = useState<string | null>(null);
  const [reason, setReason] = useState("Inappropriate or abusive content");

  const threads = useMemo(() => {
    if (!activePersona) return [];
    const bookingThreads = state.bookings
      .filter(b => activePersona.role === "admin" || b.providerId === activePersona.id || b.hirerId === activePersona.id)
      .map(b => ({ key: `booking:${b.id}`, label: `Booking · ${b.service}`, bookingId: b.id, applicationId: undefined as string | undefined, peerId: activePersona.id === b.providerId ? b.hirerId : b.providerId }));
    const appThreads = state.applications.flatMap(app => {
      const req = state.requirements.find(r => r.id === app.requirementId);
      if (!req || (activePersona.role !== "admin" && activePersona.id !== app.providerId && activePersona.id !== req.owner)) return [];
      return [{ key: `application:${app.id}`, label: `Application · ${req.title}`, bookingId: undefined as string | undefined, applicationId: app.id, peerId: activePersona.id === app.providerId ? req.owner : app.providerId }];
    });
    return [...bookingThreads, ...appThreads];
  }, [state.bookings, state.applications, state.requirements, activePersona]);

  const selected = threads.find(t => t.key === threadKey) ?? threads[0];
  const threadMessages = state.messages.filter(m => selected && (selected.bookingId ? m.bookingId === selected.bookingId : m.applicationId === selected.applicationId));

  function send() {
    if (!activePersona || activePersona.role === "admin" || !selected || (!draft.trim() && !attachment)) return;
    const now = new Date().toISOString();
    const msg = { id: `MSG-${Date.now()}`, ...(selected.bookingId ? { bookingId: selected.bookingId } : { applicationId: selected.applicationId }), sender: activePersona.name, senderId: activePersona.id, text: draft.trim(), time: "Just now · local demo", readBy: [activePersona.id], ...(attachment ? { attachment } : {}) };
    update(s => ({ ...s, messages: [...s.messages, msg], notices: [{ id: `N-${Date.now()}`, recipientId: selected.peerId, title: "New message", body: "A participant sent you a message in your LOHYRA demo conversation.", read: false }, ...s.notices] }));
    setDraft(""); setAttachment(undefined);
  }

  function markRead() {
    if (!activePersona || !selected) return;
    update(s => ({ ...s, messages: s.messages.map(m => (selected.bookingId ? m.bookingId === selected.bookingId : m.applicationId === selected.applicationId) ? { ...m, readBy: [...new Set([...(m.readBy ?? []), activePersona.id])] } : m) }));
  }

  function submitReport(messageId: string) {
    if (!activePersona || activePersona.role === "admin") return;
    const message = state.messages.find(m => m.id === messageId);
    if (!message || !message.senderId || message.senderId === activePersona.id) return;
    update(s => ({ ...s, messageReports: [...s.messageReports, { id: `MR-${Date.now()}`, messageId, reporterId: activePersona.id, reportedUserId: message.senderId!, reason, createdAt: new Date().toISOString(), status: "Open" }] }));
    setReporting(null);
  }

  return <SimulationShell title="Conversations">
    <p className="mb-4 text-sm text-slate-600">Messages are fictional and stored only in this browser. Nothing is delivered externally. Conversations are limited to the active participant's bookings and applications. Admin demonstration view is read-only.</p>
    {selected ? <>
      <select aria-label="Conversation" value={selected.key} onChange={e => setThreadKey(e.target.value)} className="mb-4 w-full rounded-lg border p-2">{threads.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}</select>
      <div className="space-y-3 rounded-xl border bg-white p-4" aria-live="polite">
        {threadMessages.map(m => <div key={m.id} className="rounded-lg bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2"><b className="text-sm">{m.sender}</b>{activePersona?.role !== "admin" && m.senderId !== activePersona?.id && <button className="text-xs text-rose-700 underline" onClick={() => setReporting(m.id)}>Report</button>}</div>
          {m.text && <p className="mt-1 whitespace-pre-wrap text-sm">{m.text}</p>}
          {m.attachment && <div className="mt-2 text-sm"><a className="underline" href={m.attachment.dataUrl} download={m.attachment.name}>{m.attachment.name}</a><span className="ml-2 text-xs text-slate-500">({Math.ceil(m.attachment.size / 1024)} KB)</span>{m.attachment.type === "image" && <img src={m.attachment.dataUrl} alt={m.attachment.name} className="mt-2 max-h-48 rounded-lg" />}</div>}
          <p className="mt-1 text-xs text-slate-400">{m.time} · {(m.readBy?.length ?? 0) > 1 ? "Read" : "Sent"}</p>
          {reporting === m.id && <div className="mt-2 flex flex-wrap gap-2"><select className="rounded border p-2 text-sm" value={reason} onChange={e => setReason(e.target.value)}><option>Inappropriate or abusive content</option><option>Spam or misleading message</option><option>Privacy concern</option><option>Other safety concern</option></select><button onClick={() => submitReport(m.id)} className="rounded bg-rose-700 px-3 py-2 text-xs font-semibold text-white">Submit report</button><button onClick={() => setReporting(null)} className="rounded border px-3 py-2 text-xs">Cancel</button></div>}
        </div>)}
        {threadMessages.length === 0 && <p className="text-sm text-slate-500">No messages in this fictional conversation yet.</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><button onClick={markRead} disabled={activePersona?.role === "admin"} className="rounded-lg border px-3 py-2 text-sm">Mark conversation read</button></div>
      {activePersona?.role !== "admin" && <div className="mt-3 space-y-2"><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a demo message" className="w-full rounded-lg border p-3" rows={3}/><div className="flex flex-wrap items-center gap-2"><label className="cursor-pointer rounded-lg border px-3 py-2 text-sm">Attach image or PDF<input type="file" accept="image/*,application/pdf" className="sr-only" onChange={e => { const file=e.target.files?.[0]; if(!file)return; if(file.size>2*1024*1024){alert("Please choose a file smaller than 2 MB.");e.currentTarget.value="";return;} if(!(file.type.startsWith("image/")||file.type==="application/pdf")){alert("Only image and PDF attachments are supported.");return;} const reader=new FileReader(); reader.onload=()=>setAttachment({name:file.name,type:file.type==="application/pdf"?"application/pdf":"image",dataUrl:String(reader.result),size:file.size}); reader.readAsDataURL(file); }}/></label>{attachment && <span className="text-xs text-slate-600">{attachment.name} <button onClick={()=>setAttachment(undefined)} className="underline">Remove</button></span>}<button disabled={!draft.trim()&&!attachment} onClick={send} className="ml-auto rounded-lg bg-teal-700 px-4 py-2 font-bold text-white disabled:opacity-40">Send</button></div><p className="text-xs text-slate-500">Image/PDF files are stored locally in this browser (maximum 2 MB per file). Do not attach sensitive documents.</p></div>}
      {activePersona?.role === "admin" && <p className="mt-2 text-xs text-amber-800">Moderator view is read-only. Open message reports are recorded in the shared simulation state.</p>}
    </> : <div className="rounded-xl border bg-white p-5 text-sm text-slate-600">No conversations are available to this persona. Select a participant with an associated booking or application.</div>}
  </SimulationShell>;
}

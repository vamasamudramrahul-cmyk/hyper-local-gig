type Props={title:string;eyebrow?:string;description:string;items?:string[];notice?:string};
export function DemoModule({title,eyebrow="LOHYRA · INFORMATIONAL PLACEHOLDER",description,items=[],notice="This screen is an informational placeholder. It is not an operational workflow and is excluded from the live investor walkthrough."}:Props){
 return <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
  <header className="rounded-2xl bg-slate-950 p-6 text-white sm:p-8"><p className="text-xs font-semibold uppercase tracking-widest text-amber-300">{eyebrow}</p><h1 className="mt-2 text-3xl font-bold">{title}</h1><p className="mt-2 max-w-3xl text-sm text-slate-300">{description}</p></header>
  <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">INFORMATIONAL PLACEHOLDER · NOT A WORKING FEATURE</div>
  <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">{notice}</p>
  {items.length>0&&<section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-semibold">Illustrative content</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(item=><li key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{item}</li>)}</ul></section>}
 </main>;
}

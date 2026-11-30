import { useState, useEffect } from 'react'
import data from './data/workflows.json'
import React from 'react'

const copyText = async (t) => { try { await navigator.clipboard.writeText(t); return true } catch { return false } }

export const Card = ({ children, className = '' }) => (
  <div className={`rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 ${className}`}>{children}</div>
)
const H = ({ children }) => <h3 className="mb-3 text-base font-semibold text-slate-100">{children}</h3>

const Tag = ({ k, ui }) =>
  k === 's' ? (
    <span className="mr-2 inline-block rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-emerald-400">✓ {ui.statutory}</span>
  ) : (
    <span className="mr-2 inline-block rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-amber-400">★ {ui.practical}</span>
  )

const Row = ({ k, ui, refText, children }) => (
  <li className="py-2 text-sm leading-relaxed text-slate-200">
    <Tag k={k} ui={ui} />
    {refText && <span className="mr-1 font-semibold text-emerald-300">{refText}: </span>}
    {children}
  </li>
)

const Check = ({ id, checked, toggle, k, hi, ui, children }) => (
  <li>
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${hi ? 'border-amber-400 bg-amber-500/10' : 'border-slate-800 hover:bg-slate-800/50'}`}>
      <input type="checkbox" className="mt-1 h-4 w-4 accent-emerald-500" checked={!!checked[id]} onChange={() => toggle(id)} />
      <span className="flex-1 text-sm leading-relaxed text-slate-200">
        {k && <Tag k={k} ui={ui} />}
        <span className={checked[id] ? 'text-slate-500 line-through' : ''}>{children}</span>
      </span>
    </label>
  </li>
)

export const Sources = ({ items, ui }) => (
  <Card>
    <H>{ui.sources}</H>
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <a key={s.n} href={s.u} target="_blank" rel="noreferrer"
           className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 hover:bg-emerald-500/20">
          🔗 {s.n}
        </a>
      ))}
    </div>
  </Card>
)

export function CarPlan({ ans, L, ui, checked, toggle }) {
  const d = data.car
  const [tab, setTab] = useState(0)
  const [copied, setCopied] = useState(false)
  const loan = ans.pay === 'loan', used = ans.type === 'used'
  const ok = (w) => w === 'always' || (w === 'new' && !used) || (w === 'used' && used) || (w === 'loan' && loan)
  const docs = d.docs.filter((x) => ok(x.when))
  const pdi = d.pdi.filter((x) => ok(x.when))
  const ids = [...docs, ...pdi].map((x) => x.id)
  const done = ids.filter((i) => checked[i]).length
  const pct = ids.length ? Math.round((done * 100) / ids.length) : 0
  const qText = d.questions.map((q, i) => `${i + 1}. ${q.t[L]}`).join('\n')

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-1 flex justify-between text-xs text-slate-400"><span>{ui.progress}</span><span>{done}/{ids.length} · {pct}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-emerald-500 transition-all" style={{ width: pct + '%' }} /></div>
      </Card>

      <div className="flex gap-1 overflow-x-auto">
        {data.ui.tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${tab === i ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{t[L]}</button>
        ))}
      </div>

      {tab === 0 && (
        <Card>
          <H>{ui.priceTitle}</H>
          <div className="mb-4 divide-y divide-slate-800 rounded-lg border border-slate-800">
            {d.priceRows.map((r) => (
              <div key={r.l.en} className="flex flex-col gap-1 p-3 text-sm sm:flex-row sm:gap-4">
                <div className="w-44 shrink-0 font-semibold text-amber-300">{r.l[L]}</div>
                <div className="text-slate-300">{r.n[L]}</div>
              </div>
            ))}
          </div>
          <ul>{d.alerts.map((a, i) => <Row key={i} k={a.k} ui={ui}>{a.t[L]}</Row>)}</ul>
        </Card>
      )}

      {tab === 1 && (
        <Card>
          {loan && <div className="mb-3 rounded-lg border border-amber-400 bg-amber-500/10 p-3 text-sm font-semibold text-amber-300">⚠ {ui.loanBanner}</div>}
          <ul className="space-y-2">
            {docs.map((x) => <Check key={x.id} id={x.id} k={x.k} hi={x.id === 'f34'} ui={ui} checked={checked} toggle={toggle}>{x.t[L]}</Check>)}
          </ul>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-200">
            {d.questions.map((q) => <li key={q.id}>{q.t[L]}</li>)}
          </ol>
          <div className="no-print mt-4 flex gap-2">
            <button onClick={async () => { setCopied(await copyText(qText)); setTimeout(() => setCopied(false), 1500) }} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-900">{copied ? ui.copied : ui.copyAll}</button>
            <button onClick={() => window.print()} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">{ui.print}</button>
          </div>
        </Card>
      )}

      {tab === 3 && (
        <Card>
          <ul className="space-y-2">
            {pdi.map((x) => <Check key={x.id} id={x.id} ui={ui} checked={checked} toggle={toggle}>{x.t[L]}</Check>)}
          </ul>
        </Card>
      )}
      <Sources items={d.sources} ui={ui} />
    </div>
  )
}

/* ---------------- DURING: police ---------------- */
export function DuringPlan({ L, ui }) {
  const d = data.during
  return (
    <div className="space-y-4">
      <Card>
        <H>⚖ {ui.rightsTitle}</H>
        <ul className="divide-y divide-slate-800">{d.rights.map((r) => <Row key={r.ref} k="s" ui={ui} refText={r.ref}>{r.t[L]}</Row>)}</ul>
      </Card>
      <Card>
        <H>🤝 {ui.familyTitle}</H>
        <ul className="divide-y divide-slate-800">{d.practical.map((p, i) => <Row key={i} k="p" ui={ui}>{p.t[L]}</Row>)}</ul>
        <a href="tel:15100" className="mt-3 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-900">📞 NALSA 15100</a>
      </Card>
      <Sources items={d.sources} ui={ui} />
    </div>
  )
}

/* ---------------- AFTER: fake phone + complaint ---------------- */
function Complaint({ L, ui }) {
  const f = data.after.complaint
  const [lang, setLang] = useState(L === 'te' ? 'te' : 'en')
  const [fields, setFields] = useState({ buyer: '', seller: '', product: '', imei: '', date: new Date().toISOString().slice(0, 10), amount: '' })
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => { setLang(L === 'te' ? 'te' : 'en') }, [L])
  useEffect(() => {
    setText(f.template[lang].replace(/\{(\w+)\}/g, (_, key) => fields[key]?.trim() || "________"))
  }, [fields, lang])
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    a.download = `hakku-complaint-${lang}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <H>📝 {ui.draftTitle}</H>
        <div className="flex overflow-hidden rounded-full border border-slate-700 text-xs">
          {[['en', 'English'], ['te', 'తెలుగు']].map(([id, l]) => (
            <button key={id} onClick={() => setLang(id)} className={`px-3 py-1.5 ${lang === id ? 'bg-amber-500 font-bold text-slate-900' : 'text-slate-300'}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        {f.fields.map((x) => (
          <label key={x.id} className="text-xs text-slate-400">{x.label[L]}
            <input value={fields[x.id]} type={x.id === 'date' ? 'date' : 'text'} onChange={(e) => setFields({ ...fields, [x.id]: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-500" />
          </label>
        ))}
      </div>
      <p className="mb-2 text-xs text-amber-300">🔒 Do not enter Aadhaar, PAN, bank or card details.</p>
      <textarea aria-label="Editable complaint" value={text} onChange={(e) => setText(e.target.value)} rows={14}
        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none focus:border-amber-500" />
      <div className="mt-3 flex gap-2">
        <button onClick={async () => { setCopied(await copyText(text)); setTimeout(() => setCopied(false), 1500) }} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-900">{copied ? ui.copied : ui.copy}</button>
        <button onClick={download} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">⬇ {ui.download}</button>
      </div>
    </Card>
  )
}

export function AfterPlan({ ans, L, ui, checked, toggle }) {
  const d = data.after
  const tips = [d.tips[ans.channel], ans.invoice === 'no' ? d.tips.noInvoice : null].filter(Boolean)
  return (
    <div className="space-y-4">
      <Card>
        <ul className="divide-y divide-slate-800">
          {d.statutory.map((s) => <Row key={s.ref} k="s" ui={ui} refText={s.ref}>{s.t[L]}</Row>)}
          {tips.map((t, i) => <Row key={i} k="p" ui={ui}>{t[L]}</Row>)}
        </ul>
      </Card>
      <Card>
        <H>🗂 {ui.evidenceTitle}</H>
        <ul className="space-y-2">{d.evidence.map((e) => <Check key={e.id} id={e.id} ui={ui} checked={checked} toggle={toggle}>{e.t[L]}</Check>)}</ul>
      </Card>
      <Complaint L={L} ui={ui} />
      <Card>
        <H>🏛 {ui.portalsTitle}</H>
        <div className="flex flex-wrap gap-2">
          {d.portals.map((p) => (
            <a key={p.u} href={p.u} target="_blank" rel="noreferrer" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/20">{p.n[L]} ↗</a>
          ))}
        </div>
      </Card>
      <Sources items={d.sources} ui={ui} />
    </div>
  )
}

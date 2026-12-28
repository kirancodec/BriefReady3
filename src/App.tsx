import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { auditRequest, bookingExample, example, type Draft } from './brief'

const paths = {
  logo: 'M7 3h7l4 4v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5m-10 5 2 2 4-4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', spark: 'M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z',
  source: 'M4 4h16v12H9l-5 4V4Zm4 5h8m-8 3h5', down: 'm6 9 6 6 6-6', edit: 'm15 5 4 4M5 19l4-1L20 7l-4-4L5 14l-1 6Z',
  audit: 'M4 19h16M6 15v-4m6 4V5m6 10v-6', brief: 'M6 3h9l4 4v14H6V3Zm9 0v5h4M9 12h7m-7 4h7',
  list: 'm4 7 2 2 3-4m3 3h8M4 15l2 2 3-4m3 3h8', question: 'M4 4h16v13h-8l-4 4v-4H4V4Zm6 5a2 2 0 1 1 3 2c-1 .5-1 1-1 1m0 2h.01',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', quote: 'M10 7H5v6h4l-2 4m12-10h-5v6h4l-2 4',
  confirmed: 'm5 12 4 4L19 6', unclear: 'M12 5v8m0 4h.01', missing: 'M6 12h12', markdown: 'M4 5h16v14H4zM7 15v-5l2 2 2-2v5m5-5v5m-2-2 2 2 2-2',
} as const
type IconName = keyof typeof paths
function Icon({ name, className = 'size-[18px]' }: { name: IconName; className?: string }) {
  return <svg className={`shrink-0 ${className}`} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

const secondary = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-control bg-panel px-3.5 text-sm font-semibold text-ink hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50'
const primary = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-white shadow-[0_2px_8px_#4f46e526] hover:bg-brand-hover'
const field = 'w-full rounded-lg border border-control bg-surface px-3.5 py-3 text-sm text-ink placeholder:text-muted'
const panels = 'min-w-0 rounded-xl border border-line bg-panel shadow-[0_4px_16px_#182b570a]'
const tabs = [
  ['Audit', 'audit'], ['Editable Brief', 'brief'], ['Checklist', 'list'], ['Client Questions', 'question'],
] as const
const statuses = [
  { key: 'confirmed', title: 'Confirmed', badge: 'text-confirmed bg-confirmed-bg', dot: 'bg-confirmed', icon: 'bg-confirmed-bg text-confirmed' },
  { key: 'unclear', title: 'Unclear', badge: 'text-unclear bg-unclear-bg', dot: 'bg-unclear', icon: 'bg-unclear-bg text-unclear' },
  { key: 'missing', title: 'Missing', badge: 'text-missing bg-missing-bg', dot: 'bg-missing', icon: 'bg-missing-bg text-missing' },
] as const
type Result = ReturnType<typeof auditRequest>

function HighlightedSource({ source, result }: { source: string; result: Result }) {
  const terms = [
    ...result.confirmed.map(item => ({ phrase: item.highlight ?? item.quote, confirmed: true })),
    ...result.unclear.map(item => ({ phrase: item.highlight ?? item.quote, confirmed: false })),
    ...Array.from(source.matchAll(/\b(?:clean|fast|affordable|launch soon)\b/gi), match => ({ phrase: match[0], confirmed: false })),
  ]
  const ranges = terms.flatMap(({ phrase, confirmed }) => {
    if (!phrase) return []
    const start = source.indexOf(phrase)
    return start >= 0 ? [{ start, end: start + phrase.length, confirmed }] : []
  }).sort((a, b) => a.start - b.start || b.end - a.end)
  let end = 0
  return <>{ranges.map(range => {
    if (range.start < end) return null
    const preceding = source.slice(end, range.start)
    end = range.end
    return <Fragment key={range.start}>{preceding}<mark className={`rounded-sm px-[3px] py-[2px] font-medium [box-decoration-break:clone] ${range.confirmed ? 'bg-confirmed-bg text-confirmed' : 'bg-unclear-bg text-unclear'}`}>{source.slice(range.start, end)}</mark></Fragment>
  })}{source.slice(end)}</>
}

function Audit({ result }: { result: Result }) {
  return <div className="grid gap-5">
    {statuses.map(({ key, title, badge, icon }) => <section key={key} aria-labelledby={`finding-${key}`}>
      <h3 id={`finding-${key}`} className={`mb-2.5 inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{title}<span>{result[key].length}</span>
      </h3>
      {result[key].length ? <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {result[key].map((item, index) => <li key={`${item.label}-${index}`} className="flex items-start gap-3 px-3.5 py-3">
          <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md ${icon}`}><Icon name={key} className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <p className="text-sm leading-5 font-semibold wrap-anywhere">{item.label}{key === 'unclear' && item.quote && item.quote.length <= 18 && <span className="ml-2 text-unclear">“{item.quote}”</span>}</p>
              {key === 'missing' && <span className="text-sm text-muted">To be confirmed</span>}
            </div>
            {key !== 'missing' && item.note && <p className="mt-1 text-sm leading-5 text-muted">{item.note}</p>}
            {item.quote && (key === 'confirmed' || item.quote.length > 18) && <blockquote className="mt-2 flex w-fit max-w-full items-start gap-2 rounded-md border-l-2 border-line bg-panel px-2.5 py-1.5 text-sm leading-5 text-muted"><Icon name="quote" className="mt-0.5 size-4" /><span className="wrap-anywhere">“{item.quote}”</span></blockquote>}
          </div>
        </li>)}
      </ul> : <p className="rounded-lg border border-line bg-surface px-3.5 py-3 text-sm text-muted">No {title.toLowerCase()} findings.</p>}
    </section>)}
  </div>
}

export default function Workspace() {
  const [source, setSource] = useState(bookingExample)
  const [input, setInput] = useState(bookingExample)
  const [editingSource, setEditingSource] = useState(false)
  const [tab, setTab] = useState(0)
  const [editedDraft, setEditedDraft] = useState<Draft | null>(null)
  const [checked, setChecked] = useState<string[]>([])
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const sourceInput = useRef<HTMLTextAreaElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const copyDialog = useRef<HTMLDialogElement>(null)
  const result = useMemo(() => auditRequest(source), [source])
  const draft = editedDraft ?? result.draft
  const weightedConfirmed = result.confirmed.length * 5
  const readiness = Math.round(100 * weightedConfirmed / (weightedConfirmed + result.unclear.length * .75 + result.missing.length * 1.5 || 1))
  const questionText = result.questions.map((question, index) => `${index + 1}. ${question}`).join('\n')
  const completed = draft.deliverables.filter(item => checked.includes(item)).length

  useEffect(() => { if (editingSource) sourceInput.current?.focus() }, [editingSource])
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 2800)
    return () => window.clearTimeout(timer)
  }, [feedback])
  useEffect(() => { if (manualCopy) copyDialog.current?.showModal() }, [manualCopy])

  function run(value: string) {
    if (!value.trim()) {
      setError('Paste or type a project request before analyzing.')
      setEditingSource(true)
      sourceInput.current?.focus()
      return
    }
    if (source !== value) { setEditedDraft(null); setChecked([]) }
    setSource(value); setInput(value); setTab(0); setEditingSource(false); setError(''); setFeedback('')
  }
  async function copy(text: string, message: string) {
    try { await navigator.clipboard.writeText(text); setFeedback(message) }
    catch { setManualCopy(text) }
  }
  function copyBrief() {
    const checklist = draft.deliverables.map(item => `- [${checked.includes(item) ? 'x' : ' '}] ${item}`).join('\n') || 'To be confirmed'
    const details = draft.details.map(item => `- **${item.label}:** ${item.note}`).join('\n')
    const pending = result.pending.map(item => `- ${item}`).join('\n')
    void copy([`# ${draft.title.trim() || 'Project brief'}`, draft.summary, `## Deliverables\n${checklist}`, details && `## Project details\n${details}`, pending && `## To be confirmed\n${pending}`, questionText && `## Client questions\n${questionText}`].filter(Boolean).join('\n\n'), 'Markdown copied')
  }

  return <>
    <header className="border-b border-line bg-panel">
      <nav aria-label="Workspace navigation" className="mx-auto grid min-h-[76px] w-full max-w-[1600px] grid-cols-1 items-center gap-x-4 gap-y-3 px-4 py-3 sm:grid-cols-[auto_1fr] sm:px-7 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <div className="flex items-center gap-2.5 font-bold tracking-[-.035em]">
          <span className="grid size-9 place-items-center rounded-lg border border-indigo-line bg-indigo-wash text-indigo-text"><Icon name="logo" className="size-5" /></span><span className="text-[21px]">Brief<span className="text-indigo-text">Ready</span></span>
        </div>
        <div className="flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-line bg-canvas px-3.5 py-2 sm:justify-self-end lg:justify-self-center" title="An estimate based on the balance of confirmed, unclear, and missing findings.">
          <span className="text-sm font-medium text-muted">Readiness Score: <strong className="ml-0.5 text-ink">{readiness}%</strong></span>
          <span role="progressbar" aria-label="Readiness score" aria-valuenow={readiness} aria-valuemin={0} aria-valuemax={100} className="h-1.5 w-[74px] overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${readiness}%` }} /></span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:col-span-2 lg:col-span-1 lg:justify-self-end">
          <button className={secondary} disabled={!questionText} onClick={() => copy(questionText, 'Questions copied')}><Icon name="copy" />{feedback === 'Questions copied' ? feedback : 'Copy Questions'}</button>
          <button className={primary} onClick={() => run(input)}><Icon name="spark" />Analyze Request</button>
        </div>
      </nav>
    </header>

    <main className="mx-auto max-w-[1600px] px-4 pt-7 pb-6 sm:px-7 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[.16em] text-indigo-text uppercase">Project workspace</p>
          <h1 className="text-[29px] leading-tight font-bold tracking-[-.045em] sm:text-[34px]">Request to brief</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Turn a client message into a clear, quote-backed project brief.</p>
        </div>
        <p className="inline-flex items-center gap-2 text-sm text-muted"><Icon name="lock" className="size-4" />Processed in this browser</p>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <section aria-labelledby="source-title" className={`${panels} flex flex-col`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4 sm:px-5 sm:py-[17px]">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface text-indigo-text"><Icon name="source" className="size-5" /></span>
              <div><h2 id="source-title" className="text-base leading-6 font-bold">Original Client Request</h2><p className="text-sm text-muted">The source for every finding.</p></div>
            </div>
            <div className="relative">
              <select aria-label="Load Example" value="" onChange={event => run(event.target.value)} className={`${secondary} appearance-none pr-9`}>
                <option value="" disabled>Load Example</option>
                <option value={bookingExample}>Booking app</option><option value={example}>Bakery website</option>
              </select>
              <Icon name="down" className="pointer-events-none absolute top-3.5 right-3 size-4 text-muted" />
            </div>
          </div>
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-line bg-panel/55 px-4 py-1">
                <span className="flex items-center gap-2 text-xs font-bold tracking-[.11em] text-muted uppercase"><Icon name="brief" className="size-4" />Client message</span>
                <button className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-indigo-text hover:underline" onClick={() => { if (editingSource) { setInput(source); setError('') }; setEditingSource(!editingSource) }}><Icon name="edit" className="size-4" />{editingSource ? 'Cancel' : 'Edit request'}</button>
              </div>
              {editingSource ? <textarea ref={sourceInput} aria-label="Client request text" aria-invalid={!!error} aria-describedby={error ? 'request-error' : undefined} maxLength={5000} value={input} onChange={e => { setInput(e.target.value); setError('') }} className="block min-h-[237px] w-full resize-y px-4 py-5 text-base leading-[1.95] sm:px-5" placeholder="Paste a client email, conversation, or request…" />
                : <blockquote className="min-h-[237px] px-4 py-5 text-base leading-[1.95] wrap-anywhere whitespace-pre-wrap sm:px-5"><HighlightedSource source={source} result={result} /></blockquote>}
              <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted"><span>{editingSource ? 'Analyze to update the audit' : 'Original wording preserved'}</span><span className="shrink-0 tabular-nums">{input.length.toLocaleString()} / 5,000</span></div>
            </div>
            {error && <p id="request-error" role="alert" className="mt-3 text-sm text-missing">{error}</p>}
            <div className="mt-5 rounded-lg border border-line bg-canvas/50 px-4 py-4">
              <p className="mb-3 text-sm font-semibold">Source highlights</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-confirmed" />Explicit requirement</span>
                <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-unclear" />Needs clarification</span>
              </div>
            </div>
            <p className="mt-auto flex gap-2 pt-5 text-sm leading-5 text-muted"><Icon name="lock" className="mt-0.5 size-4" />Your request and edits stay in this tab. Copy the brief to save it.</p>
          </div>
        </section>

        <section aria-labelledby="audit-title" className={`${panels} flex flex-col`}>
          <div className="flex items-start gap-3 px-4 pt-[17px] sm:px-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface text-indigo-text"><Icon name="audit" className="size-5" /></span>
            <div><h2 id="audit-title" className="text-base leading-6 font-bold">Structured Brief Audit</h2><p className="text-sm text-muted">Review what’s ready and what needs an answer.</p></div>
          </div>
          <div role="tablist" aria-label="Brief views" className="mx-4 mt-4 grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-1 sm:mx-5 sm:grid-cols-[.8fr_1.15fr_.9fr_1.15fr]">
            {tabs.map(([label, icon], index) => <button key={label} type="button" ref={node => { tabRefs.current[index] = node }} role="tab" aria-selected={tab === index} aria-controls="brief-view" id={`view-${index}`} tabIndex={tab === index ? 0 : -1}
              onClick={() => setTab(index)} onKeyDown={event => {
                const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
                if (next !== -1) { event.preventDefault(); setTab(next); tabRefs.current[next]?.focus() }
              }}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-1.5 text-center text-sm leading-tight font-semibold ${tab === index ? 'bg-brand text-white' : 'text-muted hover:bg-panel hover:text-ink'}`}><Icon name={icon} className="size-4" />{label}</button>)}
          </div>
          <div id="brief-view" role="tabpanel" aria-labelledby={`view-${tab}`} tabIndex={0} className="flex-1 px-4 pt-4 pb-5 sm:px-5">
            {tab === 0 && <Audit result={result} />}
            {tab === 1 && <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-semibold">Project title<input className={field} value={draft.title} maxLength={160} onChange={e => setEditedDraft({ ...draft, title: e.target.value })} /></label>
              <label className="grid gap-2 text-sm font-semibold">Confirmed scope<textarea className={field} rows={4} value={draft.summary} onChange={e => setEditedDraft({ ...draft, summary: e.target.value })} /></label>
              {draft.details.map((item, index) => <label key={index} className="grid gap-2 text-sm font-semibold">{item.label}<input className={field} value={item.note} onChange={e => setEditedDraft({ ...draft, details: draft.details.map((detail, i) => i === index ? { ...detail, note: e.target.value } : detail) })} /></label>)}
              <section className="rounded-lg border border-line bg-surface p-4"><h3 className="text-sm font-semibold text-unclear">To be confirmed</h3><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">{result.pending.map(item => <li key={item}>{item}</li>)}</ul>{!result.pending.length && <p className="mt-2 text-sm text-muted">No open decisions found.</p>}</section>
            </div>}
            {tab === 2 && <section className="rounded-lg border border-line bg-surface p-4"><h3 className="mb-2 flex flex-wrap justify-between gap-2 text-sm font-semibold">Confirmed deliverables <span aria-live="polite" className="font-medium text-muted">{completed} of {draft.deliverables.length} complete</span></h3>
              {draft.deliverables.length ? <ul className="divide-y divide-line">{draft.deliverables.map(item => <li key={item}><label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input className="size-5 shrink-0 accent-brand" type="checkbox" checked={checked.includes(item)} onChange={() => setChecked(prev => prev.includes(item) ? prev.filter(value => value !== item) : [...prev, item])} />{item}</label></li>)}</ul> : <p className="mt-3 text-sm text-muted">No deliverables could be confirmed from this request.</p>}
            </section>}
            {tab === 3 && <section className="rounded-lg border border-line bg-surface p-4"><h3 className="text-sm font-semibold">Prioritized follow-up questions</h3><p className="mt-1 text-sm text-muted">Start with the decisions that most affect the brief.</p>
              {result.questions.length ? <ol className="mt-3 divide-y divide-line">{result.questions.map((item, i) => <li key={item} className="flex gap-3 py-3 text-sm leading-6"><span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-panel text-xs font-semibold text-indigo-text">{i + 1}</span>{item}</li>)}</ol> : <p className="mt-3 text-sm text-muted">No follow-up questions found.</p>}
            </section>}
          </div>
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-panel px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted" aria-label="Finding counts">
              {statuses.map(({ key, title, dot }) => <span key={key} className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${dot}`} />{result[key].length} {title}</span>)}
            </div>
            <button className={secondary} onClick={copyBrief}><Icon name="markdown" />{feedback === 'Markdown copied' ? feedback : 'Copy Brief as Markdown'}</button>
          </div>
        </section>
      </div>
    </main>
    <p className="sr-only" role="status">{feedback}</p>
    {manualCopy && <dialog ref={copyDialog} aria-labelledby="copy-dialog-title" onClose={() => setManualCopy('')} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-line bg-panel p-5 text-ink shadow-xl backdrop:bg-ink/45">
      <h2 className="text-lg font-bold" id="copy-dialog-title">Copy text</h2><p className="my-3 text-sm text-muted">Clipboard access is unavailable. Select and copy the text below.</p>
      <textarea aria-label="Text to copy" className={field} rows={8} readOnly value={manualCopy} autoFocus onFocus={e => e.currentTarget.select()} />
      <form method="dialog" className="mt-4 flex justify-end"><button className={secondary}>Done</button></form>
    </dialog>}
  </>
}

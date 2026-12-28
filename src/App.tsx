import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { analyze, example, type Draft } from './brief'

const assetPathPrefix = '/assets'
const icons = {
  logo: '6f49f4182f4fb51a', book: 'ddf777bdf810d4c4', external: '4ef8748589419c66',
  message: '3489565169497562', dice: '897c00faba40b583', paste: '7c6d2470de9a4c63',
  lock: '9c7b533c170e5e8c', forward: '0fdf2a9b1d3da3ab', done: '0f45ea89e67b6004',
  add: '2b2b9c06887214df', original: '79990e408ba7f977', pencil: 'f7872a3eac7b6918',
  arrow: '674fc98bcc4c9415', confirmed: 'dd41619316593ab4', unclear: 'e1a48ec9c2b14bcf',
  missing: '5837fd44c654ba16', edit: 'd14ae7946f37eb41', copy: '7db7c83e39aa2460',
  pending: '043667fb2619b602', bullet: 'af3d5bcadd8f6420', copyQuestions: '3889a0c1000982fe',
}
type Layer = [string, number, number, number?, boolean?]
const mascot: Layer[] = [
  ['77c7800726dc117e', 35.38, 89.46], ['7b70d332c3217da1', 2.42, 33.08],
  ['b8426f0a4e759bed', 15.8, 12.24], ['a58ddb5f084d9634', 85.61, 49.32],
  ['bd2e0b1bece9b84f', 21.93, 56.80], ['3f87597dea5ba6e2', 8.49, 60.04],
  ['90a791c2abb88b5b', 67.39, 68.06], ['0334a4be8be3674d', 17.22, 36.07],
  ['751324525cc861b0', 8.33, 41.07], ['bde355468024779a', 61.56, 40.14],
  ['439af5671c9929c5', 24.25, 7.72], ['8f68b7270af99281', 42.19, 23.44],
  ['5b68c4cfbbcebeaa', 39.24, 36.82], ['5bc3150d7290f9dd', 77.15, 36.80, -43, true],
  ['cb14affc94d6acdc', 70.86, 31.01],
]
const magnifier: Layer[] = [
  ['a85ae3920564fd49', 5.73, 31.29], ['391903afc0763806', 16.89, 9.07],
  ['37f0c3344fac440f', 62.69, 39.28], ['405932339709c13b', 29.48, 3.68],
]
const clip = (draft = false): Layer[] => [
  [draft ? 'abb0cbc99bc2f26c' : '33eb37dcf71aabd5', 9.27, 28.71],
  [draft ? '4e8ebe65aa6bf497' : 'fda95222cf84807e', 53.37, 48.39, 8, true],
]
const bubble = (size: 'guide' | 'review' | 'draft'): Layer[] => {
  const parts = {
    guide: ['8ed76f26380c31a5', '3393064552a46c56', '5824b4600cec28b5'],
    review: ['4484585d2380780b', '9c4174155dbcd58e', '1e05db0a959bf9d1'],
    draft: ['9604b98614f5f042', '54964354a5a51239', 'cda4e3baa2bb3ae6'],
  }[size]
  return [[parts[0], 34.68, 6.31], [parts[1], 4.89, 33.95], [parts[2], 9.81, 15.78]]
}

const unchangedIcons = new Set<string>([icons.logo, icons.done])
const statusIcons = new Set<string>([icons.confirmed, icons.unclear, icons.missing, icons.pending, icons.bullet])
const actionIcons = new Set<string>([icons.forward, icons.copy])

function Asset({ id, className = '', art = false }: { id: string; className?: string; art?: boolean }) {
  const [failed, setFailed] = useState(false)
  const palette = art || unchangedIcons.has(id) || actionIcons.has(id) ? '' : statusIcons.has(id) ? 'dark:brightness-[1.7] dark:saturate-[.8]' : 'dark:invert'
  return failed
    ? <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-sm border border-current text-xs">!</span>
    : <img aria-hidden="true" alt="" src={`${assetPathPrefix}/${id}.svg`} onError={() => setFailed(true)} className={`block max-w-none shrink-0 ${palette} ${className}`} />
}

function Art({ layers, width = 82, height = 70, className = '' }: { layers: Layer[]; width?: number; height?: number; className?: string }) {
  return <div aria-hidden="true" className={`relative isolate shrink-0 dark:drop-shadow-[0_0_1px_#e7cfb9] ${className}`} style={{ width, height }}>
    {layers.map(([id, x, y, angle, center]) => <div key={id} className="absolute" style={{ left: `${x}%`, top: `${y}%`, transform: `${center ? 'translate(-50%, -50%) ' : ''}rotate(${angle ?? 0}deg)` }}><Asset id={id} art /></div>)}
  </div>
}

const pill = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-control bg-surface px-5 font-semibold-face text-[16px] tracking-[-.3px] hover:bg-surface-hover'
const primary = 'inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-full bg-accent px-[23px] font-bold-face text-[17px] tracking-[-.35px] text-accent-ink hover:bg-accent-hover focus-visible:outline-ink'
const quiet = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 font-semibold-face text-[16px] hover:underline underline-offset-4'
const card = 'min-w-0 rounded-[24px] border border-surface-border bg-surface shadow-[0_5px_16px_#2b210f08]'
const peach = 'min-w-0 rounded-[22px] border border-question-border bg-question'
const smallHeading = 'font-display font-bold text-[23px] leading-[30px] tracking-[-.7px]'
const field = 'w-full rounded-xl border border-control bg-field px-3 py-2 text-[17px]'
const mainWidth = 'mx-auto w-[calc(100%-48px)] max-w-[1144px]'
const guides = [
  [magnifier, 'Check the request', 'See what’s confirmed, unclear, or missing, with quotes from the original message.'],
  [clip(), 'Review your brief', 'Edit the draft and check off deliverables the client specifically requested.'],
  [bubble('guide'), 'Ask the right questions', 'Copy a short list of questions to settle the remaining details with your client.'],
] as const
const classifications = [
  ['confirmed', 'Confirmed', 'bg-confirmed-fill text-confirmed'],
  ['unclear', 'Unclear', 'bg-unclear-fill text-unclear'],
  ['missing', 'Missing', 'bg-missing-fill text-missing'],
] as const
const steps = ['Request', 'Review', 'Draft brief']
type Step = 0 | 1 | 2
type Result = ReturnType<typeof analyze>

type Theme = 'light' | 'dark'
const themeKey = 'briefready-theme'
const darkPreference = '(prefers-color-scheme: dark)'

function ThemeToggle({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return <button type="button" className={`${pill} size-[52px] shrink-0 !px-0`} aria-label="Dark mode" aria-pressed={dark} title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle}>
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" /></> : <path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z" />}
    </svg>
  </button>
}

function Header({ step, navigate, start, sample, dark, toggleTheme }: { step: Step; navigate: (step: Step) => void; start: () => void; sample: () => void; dark: boolean; toggleTheme: () => void }) {
  return <header className="border-b border-guide">
    <nav aria-label="Main navigation" className="mx-auto flex min-h-[87px] w-[calc(100%-48px)] max-w-[1184px] flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 md:py-0">
      <button type="button" aria-label="BriefReady home" onClick={() => navigate(0)} className="flex min-h-11 cursor-pointer items-center gap-2 font-brand text-[29px] leading-9 font-extrabold tracking-[-1.36px]">
        <span className="grid h-10 w-[38px] place-items-center"><Asset id={icons.logo} className="-rotate-9" /></span>BriefReady
      </button>
      {step === 0 ? <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5">
        <a className={`${quiet} hidden sm:inline-flex`} href="#how-it-works"><Asset id={icons.book} />How it works</a>
        <button type="button" className={`${pill} min-h-[46px]`} onClick={sample}>Example brief<Asset id={icons.external} /></button>
        <ThemeToggle dark={dark} toggle={toggleTheme} />
      </div> : <>
        <ol aria-label="Brief progress" className="order-last flex w-full items-center justify-center gap-2 sm:gap-4 md:order-0 md:w-auto">
          {steps.map((label, i) => <li key={label} className="flex items-center gap-2 sm:gap-4">
            {i > 0 && <span aria-hidden="true" className={`hidden h-px w-9 sm:block ${i <= step ? 'bg-step-line' : 'bg-guide'}`} />}
            <button type="button" aria-current={i === step ? 'step' : undefined} className={`${quiet} gap-[9px] text-[15px] ${i === step ? 'font-bold-face' : i > step ? 'text-subtle' : ''}`} onClick={() => navigate(i as Step)}>
              <span aria-hidden="true" className={`grid size-[26px] place-items-center rounded-full font-bold-face text-[14px] ${i < step ? 'bg-completed text-white' : i === step ? 'bg-accent text-accent-ink' : 'bg-step'}`}>{i < step ? <Asset id={icons.done} /> : i + 1}</span>{label}
            </button>
          </li>)}
        </ol>
        <div className="flex items-center gap-3"><button type="button" className={`${pill} min-h-[46px]`} onClick={start}><Asset id={icons.add} />New request</button><ThemeToggle dark={dark} toggle={toggleTheme} /></div>
      </>}
    </nav>
  </header>
}

function PageTitle({ title, note, children, headingRef }: { title: string; note: string; children: ReactNode; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
    <div><h1 ref={headingRef} tabIndex={-1} className="font-display text-[50px] leading-[1.12] font-bold tracking-[-2.1px]">{title}</h1><p className="mt-[9px] text-[18px] leading-[27px] tracking-[-.3px] text-muted">{note}</p></div>
    <div className="flex flex-wrap gap-3">{children}</div>
  </div>
}

function Highlighted({ text, results }: { text: string; results: Result }) {
  const ranges = [...results.confirmed.map(f => ({ ...f, ok: true })), ...results.unclear.map(f => ({ ...f, ok: false }))]
    .flatMap(f => {
      const phrase = f.highlight ?? f.quote
      if (!phrase) return []
      const start = text.indexOf(phrase)
      return start < 0 ? [] : [{ start, end: start + phrase.length, ok: f.ok }]
    }).sort((a, b) => a.start - b.start || b.end - a.end)
  let end = 0
  return <>{ranges.map(range => {
    if (range.start < end) return null
    const before = text.slice(end, range.start)
    end = range.end
    return <Fragment key={range.start}>{before}<mark className={`bg-transparent font-medium-face underline decoration-[4px] underline-offset-[1.5px] [text-decoration-skip-ink:none] ${range.ok ? 'text-confirmed-quote decoration-confirmed-line' : 'text-unclear-quote decoration-unclear-line'}`}>{text.slice(range.start, end)}</mark></Fragment>
  })}{text.slice(end)}</>
}

function EditDialog({ draft, save, close }: { draft: Draft; save: (draft: Draft) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onCancel={e => { e.preventDefault(); close() }} aria-labelledby="edit-title" className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-32px)] max-w-[650px] overflow-y-auto rounded-[22px] border border-surface-border bg-surface p-6 text-ink shadow-xl backdrop:bg-[#201f1c]/40 dark:backdrop:bg-black/65">
    <form className="grid gap-4" onSubmit={e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const get = (name: string) => String(data.get(name) ?? '').trim()
      if (!get('title') || !get('summary')) return
      save({ title: get('title'), summary: get('summary'), deliverables: [...new Set(get('deliverables').split('\n').map(s => s.trim()).filter(Boolean))], details: draft.details.flatMap((item, i) => get(`detail${i}`) ? [{ ...item, note: get(`detail${i}`) }] : []) })
    }}>
      <h2 id="edit-title" className="font-display text-[32px] font-bold tracking-[-1px]">Edit brief</h2>
      <label className="grid gap-1 font-semibold-face">Project title<input name="title" className={field} defaultValue={draft.title} required pattern=".*\S.*" maxLength={150} autoFocus /></label>
      <label className="grid gap-1 font-semibold-face">Summary<textarea name="summary" className={field} defaultValue={draft.summary} required rows={3} maxLength={5000} /></label>
      <label className="grid gap-1 font-semibold-face">Deliverables <span className="font-regular text-[15px] text-muted">One item per line.</span><textarea name="deliverables" className={field} defaultValue={draft.deliverables.join('\n')} rows={4} maxLength={5000} /></label>
      {draft.details.map(({ label, note }, i) => <label key={i} className="grid gap-1 font-semibold-face">{label}<input name={`detail${i}`} className={field} defaultValue={note} maxLength={600} /></label>)}
      <div className="mt-2 flex flex-wrap justify-end gap-3"><button type="button" className={pill} onClick={close}>Cancel</button><button type="submit" className={primary}>Save edits</button></div>
    </form>
  </dialog>
}

export default function App() {
  const [themeChoice, setThemeChoice] = useState<Theme | null>(() => {
    try {
      const saved = localStorage.getItem(themeKey)
      return saved === 'light' || saved === 'dark' ? saved : null
    } catch { return null }
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(darkPreference).matches)
  const theme = themeChoice ?? (systemDark ? 'dark' : 'light')
  const [step, setStep] = useState<Step>(0)
  const [request, setRequest] = useState('')
  const [source, setSource] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [checked, setChecked] = useState<string[]>([])
  const [editing, setEditing] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const [error, setError] = useState('')
  const message = useRef<HTMLTextAreaElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const questions = useRef<HTMLHeadingElement>(null)
  const copyDialog = useRef<HTMLDialogElement>(null)
  const focusQuestions = useRef(false)
  const shouldFocus = useRef(false)
  const results = useMemo(() => analyze(source), [source])
  const brief = draft ?? results.draft

  useEffect(() => {
    const query = window.matchMedia(darkPreference)
    const update = () => setSystemDark(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => { delete document.documentElement.dataset.theme }
  }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setThemeChoice(next)
    try { localStorage.setItem(themeKey, next) } catch { /* Theme still applies for this visit. */ }
  }

  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    window.scrollTo(0, 0)
    if (focusQuestions.current && questions.current) {
      questions.current.focus()
      focusQuestions.current = false
    } else heading.current?.focus({ preventScroll: true })
  }, [step])
  useEffect(() => {
    if (!feedback) return
    const id = window.setTimeout(() => setFeedback(''), 2500)
    return () => window.clearTimeout(id)
  }, [feedback])
  useEffect(() => { if (manualCopy) copyDialog.current?.showModal() }, [manualCopy])

  function navigate(next: Step) {
    if (next !== step) { shouldFocus.current = true; setStep(next); setFeedback(''); setError('') }
  }
  function generate(value: string, next: Step) {
    if (!value.trim()) { setError('Paste or type a client request to generate a brief.'); message.current?.focus(); return }
    if (source !== value) { setDraft(null); setChecked([]) }
    setSource(value)
    navigate(next)
  }
  function start() {
    setRequest(''); setSource(''); setDraft(null); setChecked([]); navigate(0)
  }
  async function paste() {
    try {
      const text = await navigator.clipboard.readText()
      if (!text.trim()) { setError('Your clipboard is empty. Type or paste a client request.'); message.current?.focus(); return }
      const start = message.current?.selectionStart ?? request.length
      const end = message.current?.selectionEnd ?? start
      setRequest(`${request.slice(0, start)}${text}${request.slice(end)}`.slice(0, 5000)); setError('')
    } catch {
      setError('Clipboard access is unavailable. Paste directly into the request field.')
    }
    message.current?.focus()
  }
  async function copy(kind: 'brief' | 'questions', text: string) {
    try { await navigator.clipboard.writeText(text); setFeedback(kind) }
    catch { setManualCopy(text) }
  }
  const questionText = results.questions.map((question, i) => `${i + 1}. ${question}`).join('\n')
  const completed = brief.deliverables.filter(item => checked.includes(item)).length
  const getBriefText = () => {
    const parts = [brief.title, brief.summary,
      `Deliverables\n${brief.deliverables.map(item => `- [${checked.includes(item) ? 'x' : ' '}] ${item}`).join('\n') || 'To be confirmed'}`,
      brief.details.length && `Project details\n${brief.details.map(f => `${f.label}: ${f.note}`).join('\n')}`,
      results.pending.length && `To be confirmed\n${results.pending.map(item => `- ${item}`).join('\n')}`,
      questionText && `Client questions\n${questionText}`]
    return parts.filter(Boolean).join('\n\n')
  }
  function downloadBrief() {
    const url = URL.createObjectURL(new Blob([getBriefText()], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'briefready-project-brief.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setFeedback('download')
  }
  const closeEdit = () => { setEditing(false); requestAnimationFrame(() => editButton.current?.focus()) }

  return <div className="bg-paper text-ink [zoom:.86] md:[zoom:clamp(.71,calc(100vw/1440px),1)]">
    <Header step={step} navigate={navigate} start={start} sample={() => { setRequest(example); generate(example, 2) }} dark={theme === 'dark'} toggleTheme={toggleTheme} />
    <main key={step} className={`${mainWidth} animate-dissolve pb-[68px] ${step !== 0 ? 'pt-[55px]' : ''}`}>
      {step === 0 ? <>
        <section aria-labelledby="hero-title" className="flex flex-wrap items-center justify-between gap-3 pt-[34px] pb-7 lg:flex-nowrap">
          <div className="min-w-0 flex-1 basis-[530px]">
            <h1 id="hero-title" ref={heading} tabIndex={-1} className="font-display text-[clamp(43px,7vw,72px)] leading-[1.08] font-bold tracking-[-.045em]">Turn messy requests<br className="hidden sm:block" /> <span className="whitespace-nowrap">into <em className="ml-1 font-accent text-[1.028em] font-semibold text-accent-text italic [font-variation-settings:'SOFT'_0,'WONK'_1]">clear briefs.</em></span></h1>
            <p className="mt-[22px] max-w-[570px] text-[20px] leading-[30px] tracking-[-.35px] text-muted">Paste a client message to get a project brief, a deliverables checklist, and the questions to ask before you start.</p>
          </div>
          <Art width={424} height={294} layers={mascot} className="mx-auto [zoom:.72] sm:[zoom:.85] lg:mx-0 lg:[zoom:1]" />
        </section>
        <form onSubmit={e => { e.preventDefault(); generate(request, 1) }} className={`${card} grid gap-[18px] px-5 pt-[18px] pb-[26px] shadow-[0_2px_2px_#2b210f0d,0_6px_16px_#2b210f0d] sm:px-7`}>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <label htmlFor="request" className={`flex items-center gap-[11px] ${smallHeading} text-[24px]`}><Asset id={icons.message} />Client request</label>
            <button type="button" className={`${quiet} text-[15.5px]`} onClick={() => { setRequest(example); setError(''); message.current?.focus() }}><Asset id={icons.dice} className="rotate-12" />Try an example</button>
          </div>
          <div className="flex min-h-[160px] flex-col gap-2 rounded-[14px] border border-surface-border bg-field px-5 pt-[17px] pb-[12px]">
            <textarea id="request" ref={message} maxLength={5000} rows={2} value={request} aria-describedby={error ? 'request-error request-count' : 'request-count'} aria-invalid={Boolean(error && !request.trim())} onChange={e => { setRequest(e.target.value); setError('') }} className="min-h-[65px] w-full flex-1 resize-y text-left text-[18px] leading-[27px] tracking-[-.25px] placeholder:text-subtle" placeholder="Paste a client email, chat message, or project description here…" />
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <div className="flex flex-wrap items-center gap-x-3"><button type="button" className={`${pill} gap-[7px] px-[14px] text-[14px]`} onClick={paste}><Asset id={icons.paste} />Paste text</button>
                {request && <button type="button" className={`${quiet} text-[14px]`} onClick={() => { setRequest(''); setError(''); message.current?.focus() }}>Clear request</button>}
              </div>
              <span id="request-count" className="font-medium-face text-[14px] text-subtle">{request.length.toLocaleString('en-US')} / 5,000</span>
            </div>
          </div>
          {error && <p id="request-error" role="alert" className="text-[16px] text-missing">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-medium-face text-[16px] text-muted"><Asset id={icons.lock} />Requests stay in this browser tab. Remove sensitive details before pasting.</p>
            <button type="submit" className={primary}>Generate brief<Asset id={icons.forward} /></button>
          </div>
        </form>
        <section id="how-it-works" aria-labelledby="guide-title" className="mt-16">
          <div className="mb-8 flex items-center gap-5"><h2 id="guide-title" className="font-display text-[34px] leading-[42px] font-bold tracking-[-1.2px]">How it works</h2><span className="h-px flex-1 bg-guide" /></div>
          <div className="grid gap-7 sm:grid-cols-3 lg:gap-12">
            {guides.map(([art, title, description]) => <article key={title}><Art layers={art} /><h3 className={`${smallHeading} mt-3`}>{title}</h3><p className="mt-2 text-[16.5px] leading-[25px] tracking-[-.18px] text-muted">{description}</p></article>)}
          </div>
        </section>
      </> : step === 1 ? <>
        <PageTitle headingRef={heading} title="Scope review" note="Compare each finding with your client’s original message. Automated findings can miss context.">
          <button type="button" className={primary} onClick={() => navigate(2)}>Open draft brief<Asset id={icons.forward} /></button>
        </PageTitle>
        <div className="grid gap-6 md:grid-cols-[minmax(0,438fr)_minmax(0,682fr)]">
          <div className="flex min-w-0 flex-col gap-[22px]">
            <section className={`${card} flex flex-1 flex-col p-7`}>
              <div className="flex items-center justify-between gap-3"><h2 className={`${smallHeading} flex items-center gap-[11px]`}><Asset id={icons.original} />Original request</h2><button className={`${quiet} text-[15px]`} type="button" onClick={() => navigate(0)}><Asset id={icons.pencil} />Edit</button></div>
              <blockquote className="mt-4 text-[18.5px] leading-[31px] tracking-[-.21px] break-words whitespace-pre-wrap text-source"><Highlighted text={source} results={results} /></blockquote>
              <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-9 font-medium-face text-[14px] text-detail">
                {[['Confirmed', 'bg-confirmed-line'], ['Unclear', 'bg-unclear-line']].map(([label, color]) => <span key={label} className="flex items-center gap-[9px]"><span className={`h-[5px] w-5 rounded-full ${color}`} />{label}</span>)}
              </div>
            </section>
            <aside className={`${peach} flex flex-col items-start px-7 pt-[23px] pb-3`}><Art layers={bubble('review')} width={70.52} height={60.2} /><h2 className={`${smallHeading} mt-4 text-[24px]`}>{results.questions.length} {results.questions.length === 1 ? 'question' : 'questions'} for your client</h2><p className="mt-2 text-[16px] leading-6 text-question-note">Only confirmed details go into the brief. The rest stay marked “To be confirmed” until your client answers.</p><button type="button" className={`${quiet} mt-3 font-bold-face`} onClick={() => { focusQuestions.current = true; navigate(2) }}>View client questions<Asset id={icons.arrow} /></button></aside>
          </div>
          <section aria-label="Scope findings" className={`${card} divide-y divide-rule px-6 sm:px-8`}>
            {classifications.map(([key, label, color]) => <div key={key} className="py-8">
              <h2 className="flex flex-wrap items-center gap-[11px] font-display text-[25px] leading-8 font-bold tracking-[-.8px]"><Asset id={icons[key]} />{label} <span className={`inline-grid h-[26px] min-w-7 place-items-center rounded-[9px] px-1 font-bold-face text-[15px] ${color}`}>{results[key].length}</span></h2>
              {results[key].length ? <dl className="mt-[19px] grid gap-[17px]">
                {results[key].map((finding, i) => <div key={`${finding.label}-${i}`} className="grid gap-x-[18px] gap-y-1 text-[16.5px] leading-[27px] tracking-[-.17px] sm:grid-cols-[140px_minmax(0,1fr)]"><dt className="font-semibold-face">{finding.label}</dt><dd className="break-words text-detail">{finding.quote && <span className={key === 'unclear' ? 'font-semibold-face text-unclear' : ''}>“{finding.quote}”</span>}{finding.quote && finding.note ? ' ' : ''}{finding.note}</dd></div>)}
              </dl> : <p className="mt-4 text-[16.5px] text-muted">{key === 'confirmed' ? 'No details could be confirmed from this request.' : 'No findings in this category.'}</p>}
            </div>)}
          </section>
        </div>
      </> : <>
        <PageTitle headingRef={heading} title="Draft brief" note="Check the draft before you share it with your client.">
          <button ref={editButton} type="button" className={`${pill} min-h-[52px] px-[23px] text-[17px]`} onClick={() => setEditing(true)}><Asset id={icons.edit} />Edit brief</button>
          <button type="button" className={primary} onClick={() => copy('brief', getBriefText())}><Asset id={icons.copy} />{feedback === 'brief' ? 'Brief copied' : 'Copy brief'}</button>
        </PageTitle>
        <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,702fr)_minmax(0,418fr)]">
          <article className={`${card} divide-y divide-rule px-6 sm:px-8`}>
            <div className="flex items-center gap-[14px] py-8"><Art layers={clip(true)} width={75.44} height={64.4} /><div className="min-w-0"><h2 className="font-display text-[32px] leading-[39px] font-bold tracking-[-1.05px] break-words">{brief.title}</h2><p className="mt-1 text-[17px] leading-[26px] break-words text-detail">{brief.summary}</p></div></div>
            <section className="py-7"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className={smallHeading}>Deliverables</h3><p aria-live="polite" className="font-medium-face text-[14.5px] text-subtle">{completed} of {brief.deliverables.length} complete</p></div>
              {brief.deliverables.length ? <div className="mt-2 grid gap-x-6 sm:grid-cols-2">{brief.deliverables.map(item => <label key={item} className="flex min-h-11 cursor-pointer items-center gap-[11px] font-medium-face text-[16.5px] leading-[25px] break-words"><input type="checkbox" checked={checked.includes(item)} onChange={() => setChecked(prev => prev.includes(item) ? prev.filter(s => s !== item) : [...prev, item])} className="size-[21px] shrink-0 appearance-none rounded-[5px] border border-control-strong bg-surface checked:appearance-auto accent-accent" /><span className="min-w-0">{item}</span></label>)}</div> : <p className="mt-3 text-[16.5px] text-muted">To be confirmed</p>}
            </section>
            <section className="py-8"><h3 className={smallHeading}>Project details</h3>
              {brief.details.length ? <dl className="mt-4 grid gap-[11px]">{brief.details.map((item, i) => <div key={`${item.label}-${i}`} className="grid grid-cols-[106px_minmax(0,1fr)] gap-[14px] text-[16.5px] leading-[26px]"><dt className="font-semibold-face">{item.label}</dt><dd className="break-words text-detail">{item.note}</dd></div>)}</dl> : <p className="mt-3 text-[16.5px] text-muted">To be confirmed</p>}
            </section>
            <section className="py-8"><h3 className={`${smallHeading} flex items-center gap-[10px]`}><Asset id={icons.pending} />To be confirmed</h3>
              {results.pending.length ? <ul className="mt-4 grid gap-x-6 gap-y-[10px] text-[16.5px] leading-[26px] text-detail sm:grid-cols-2">{results.pending.map(item => <li key={item} className="flex items-center gap-[10px]"><Asset id={icons.bullet} />{item}</li>)}</ul> : <p className="mt-3 text-[16.5px] text-muted">No open decisions found.</p>}
            </section>
            <div className="py-2"><button type="button" className={`${quiet} text-[17px]`} onClick={downloadBrief}>{feedback === 'download' ? 'Brief downloaded' : 'Download brief (.txt)'}</button></div>
          </article>
          <aside aria-labelledby="client-questions" className={`${peach} flex flex-col p-7`}>
            <Art layers={bubble('draft')} width={75.44} height={64.4} /><h2 ref={questions} tabIndex={-1} id="client-questions" className="mt-[14px] font-display text-[29px] leading-[35px] font-bold tracking-[-.97px]">Client questions</h2>
            <p className="mt-[5px] text-[16px] leading-6 text-question-text">Start with the most important decisions.</p>
            {results.questions.length ? <>
              <ol className="my-auto divide-y divide-question-rule py-6">{results.questions.map((question, i) => <li key={question} className="flex items-start gap-3 py-[17px] font-medium-face text-[16.5px] leading-[25px]"><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-question-number font-bold-face text-[15px] text-question-number-text">{i + 1}</span>{question}</li>)}</ol>
              <button type="button" className={`${pill} mt-auto min-h-[50px] w-full border-question-control! font-bold-face`} onClick={() => copy('questions', questionText)}><Asset id={icons.copyQuestions} />{feedback === 'questions' ? 'Questions copied' : 'Copy questions'}</button>
            </> : <p className="mt-8 text-[17px] text-question-text">No follow-up questions found. Check the draft against your original request before sharing.</p>}
          </aside>
        </div>
      </>}
    </main>
    <div role="status" className="sr-only">{feedback === 'download' ? 'Brief downloaded' : feedback && `${feedback === 'brief' ? 'Brief' : 'Questions'} copied to clipboard`}</div>
    {editing && <EditDialog draft={brief} close={closeEdit} save={next => { setDraft(next); setChecked(prev => prev.filter(item => next.deliverables.includes(item))); closeEdit() }} />}
    {manualCopy && <dialog ref={copyDialog} aria-labelledby="copy-title" onClose={() => setManualCopy('')} className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-xl rounded-[22px] border border-surface-border bg-surface p-6 text-ink shadow-xl backdrop:bg-[#201f1c]/40 dark:backdrop:bg-black/65">
      <h2 id="copy-title" className="font-display text-2xl font-bold">Copy text</h2><p className="my-3 text-base text-muted">Clipboard access is unavailable. Select and copy the text below.</p>
      <textarea aria-label="Text to copy" className={field} rows={8} readOnly value={manualCopy} autoFocus onFocus={e => e.currentTarget.select()} />
      <form method="dialog" className="mt-3 flex justify-end"><button className={pill}>Done</button></form>
    </dialog>}
  </div>
}

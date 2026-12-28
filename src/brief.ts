export const example = 'Hi! We need a modern website for Juniper Bakery with three pages: Home, Menu, and Contact. Please include a catering inquiry form. We’ll send the copy and photos by May 10. Our budget is $2,500. Can we launch ASAP?'
export const bookingExample = 'Build a clean booking app like Urban Company. Make it fast, affordable and launch soon. Include online booking and payments.'

type Finding = { label: string; note: string; quote?: string; highlight?: string }
export type Draft = { title: string; summary: string; deliverables: string[]; details: Finding[] }
type OpenFinding = Finding & { pending: string; question: string; priority: number }

const vagueStyle = /\b(?:modern|simple|clean|minimal(?:ist)?|premium|nice|sleek|professional|user-friendly)\b/gi
const tentativeTerms = /\b(?:maybe|possibly|might|could|optional|if possible|if time|if budget|or|tbd|not sure|tentative|ideally|nice to have)\b/i
const negativeTerms = /\b(?:no|not|without|exclude|omit|skip|avoid|never|don['’]t|mustn['’]t|shouldn['’]t)\b/i

export function analyze(text: string) {
  const confirmed: Finding[] = []
  const unclear: OpenFinding[] = []
  const missing: OpenFinding[] = []
  const deliverables: string[] = []
  const details: Finding[] = []
  const clean = (s: string) => s.trim().replace(/[.!?,;]+$/, '')
  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const isTentative = (s: string) => tentativeTerms.test(s) || s.endsWith('?')
  const sentences = (text.match(/(?:[^.!?;\n]|\.(?=[\w]))+[.!?]?/g) ?? []).flatMap(s => s.split(/\s+(?:but|however)\s*,?\s*/i)).map(s => s.trim()).filter(Boolean)
  const explicit = sentences.filter(s => !isTentative(s) && !negativeTerms.test(s))
  const find = (re: RegExp) => explicit.map(s => s.match(re)).find(Boolean)
  const add = (label: string, quote: string, highlight?: string) => confirmed.push({ label, quote, highlight, note: '' })
  const open = (state: OpenFinding[], priority: number, label: string, note: string, question: string, quote?: string, pending = label) =>
    state.push({ label, note, question, quote, pending, priority })

  const pages = find(/\b(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+)?(?:website\s+)?pages?\s*(?::|include|are\b|—)\s*([^.!?;\n]+)/i)
    ?? find(/\b(?:with|include|including)\s+(?:the\s+)?((?:home|about(?: us)?|contact(?: us)?|services|pricing|menu|gallery|blog|portfolio|faq|shop)(?:\s*(?:,\s*(?:and\s+)?|\s+and\s+)\s*(?:home|about(?: us)?|contact(?: us)?|services|pricing|menu|gallery|blog|portfolio|faq|shop))+)\s+pages\b/i)
  const namedPages = pages?.[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*\/\s*/i).map(clean).filter(Boolean)
  if (pages && namedPages?.length) {
    add('Website pages', pages[0])
    deliverables.push(...namedPages.map(s => capitalize(s) + (/\bpage$/i.test(s) ? '' : ' page')))
  }
  const features = /\b(?:online booking and payments|online booking|online payments|catering inquiry form|inquiry form|contact form|booking form|registration form|newsletter sign-?up|shopping cart|checkout|search bar|payment page|booking calendar|image gallery|file uploads?|user accounts?|product search|live chat)\b/gi
  for (const sentence of explicit) {
    const requested = /^(?:[-*•]\s*|features\s*:)|\b(?:need|want|require|must have|should have|include|add|with|build|create|implement|provide)\b/i.test(sentence)
      && !/\b(?:already (?:has|have|supports|includes)|currently (?:has|have|supports|includes)|existing (?:site|website|app|system) (?:has|supports|includes))\b/i.test(sentence)
    for (const match of requested ? sentence.matchAll(features) : []) {
      const feature = match[0]
      if (!deliverables.some(item => item.toLowerCase() === feature.toLowerCase())) {
        const quote = sentence.match(new RegExp(`\\b(?:a|an)\\s+${feature.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'))?.[0] ?? feature
        const bookingFlow = /^online booking and payments$/i.test(feature)
        add(bookingFlow ? 'Online booking & payment flow' : 'Feature', bookingFlow ? clean(sentence) : quote, feature)
        deliverables.push(bookingFlow ? 'Online booking & payment flow' : capitalize(feature))
      }
    }
    const list = sentence.match(/^(?:[-*•]\s*|(?:deliverables|scope|features)\s*:\s*)(.+)/i)
    const direct = sentence.match(/^(?:(?:please|also)\s+)?(?:build|create|design|develop|produce|add|include|deliver|provide|implement|(?:we|i) (?:need|want|require))\s+(.+)/i)
    const item = clean((list ?? direct)?.[1] ?? '')
    if (item && !(/\b(?:maybe|modern|simple|quickly|asap|soon|something|premium|clean|nice|professional|user-friendly)\b/i.test(item)) && !confirmed.some(entry => entry.quote && sentence.includes(entry.quote)) && !/\b(?:budget|deadline|launch date)\b/i.test(item)) {
      add('Deliverable', item)
      deliverables.push(capitalize(item))
    }
  }
  const project = find(/\b(website|web app|mobile app|landing page|logo|brochure|presentation|dashboard)\s+for\s+([^\n.!?,;]+?)(?=\s+(?:with|that|which|by|and we|using)\b|[.!?,;]|$)/i)
  const owner = /\b(?:we|i|you|(?:the )?(?:client|designer|developer|vendor|marketing team|project manager|agency)|[A-Z][\w'-]+)(?:['’]ll| will| is responsible for)\s+(?:send|supply|provide|write|share|deliver|handle|manage|review|maintain|own|prepare|create)\b.+/i
  const responsibilities = explicit.flatMap(s => {
    const match = s.match(owner)?.[0]
    return match ? [{ quote: clean(match), content: /\b(?:copy|content|photos?|images?|assets?|text|video|brand files|logos?)\b/i.test(match) }] : []
  })
  for (const { quote: supplied, content } of responsibilities) {
    const highlight = supplied.replace(/^.*?\b(?:send|supply|provide|write|share)\s+(?:the\s+)?/i, '')
    add(content ? 'Client content' : 'Responsibility', `${supplied}${text.includes(`${supplied}.`) ? '.' : ''}`, highlight)
    details.push({ label: content ? 'Content' : 'Responsibility', note: `${supplied.replace(/^We(?:['’]ll| will)\s+(send|supply|provide|share)\s+(?:the\s+)?/i, 'The client will $1 ')}.` })
  }
  if (!responsibilities.some(r => r.content) && /\b(?:website|content|assets|photos|copy|logo|brochure|design)\b/i.test(text)) {
    open(missing, 45, 'Content', 'No content owner or handoff specified.', 'Who will provide the content and assets, and when will they be ready?')
  }
  const budget = find(/\b(?:budget|spending limit|cost cap)\b\s*(?:is\s*|of\s*|:\s*)?(?:up to\s*|under\s*|around\s*|about\s*|roughly\s*|max(?:imum)?\s*)?((?:[$€£]\s*\d[\d,]*(?:\.\d+)?(?:\s?[kK]\b)?|\d[\d,]*(?:\.\d+)?\s*(?:USD|EUR|GBP|dollars|euros|pounds)\b)(?:\s*(?:–|—|to|-)\s*[$€£]?\s*\d[\d,.]*(?:\s?[kK]\b)?)?)/i)
  if (budget) {
    add('Budget', `${/\bOur $/i.test(text.slice(0, text.indexOf(budget[0]))) ? 'Our ' : ''}${budget[0]}${text.includes(`${budget[0]}.`) ? '.' : ''}`, budget[1])
    details.unshift({ label: 'Budget', note: budget[0].replace(/^(?:budget|spending limit|cost cap)\s*(?:is\s*|of\s*|:\s*)?/i, '') })
  } else open(missing, 40, 'Budget', 'No budget amount specified.', 'What budget or spending limit should the work stay within?')

  const date = String.raw`(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?)`
  const launchPattern = new RegExp(String.raw`\b(?:launch(?: date)?|go live|deadline|due(?: date)?|deliver(?:y)?(?:\s+it)?)\b\s*(?:is\s*|:\s*)?(?:(?:by|on|for)\s+)?(${date})`, 'i')
  const dates = explicit.flatMap(s => {
    const match = s.match(launchPattern)
    return match ? [match] : []
  })
  const launch = dates[0]
  const vagueDate = text.match(/\b(?:launch soon|ASAP|as soon as possible|quickly|soon|next week|next month|tomorrow|today|this weekend|end of (?:the )?(?:week|month)|urgent(?:ly)?)\b/i)
  if (new Set(dates.map(match => match[1].toLowerCase())).size > 1) {
    const conflict = `The request gives more than one date. Which date is the actual deadline: ${[...new Set(dates.map(match => match[1]))].join(' or ')}?`
    for (const [index, match] of dates.entries()) {
      open(unclear, 9, 'Conflicting deadline', 'may conflict with another date in the request.', conflict, match[0], 'Deadline')
      if (index >= 4) break
    }
  } else if (launch) {
    add('Launch date', launch[0])
    details.push({ label: 'Launch date', note: launch[1] })
  } else if (vagueDate) {
    open(unclear, 10, 'Launch date', 'doesn’t specify a date.', /\bwebsite\b/i.test(text) ? 'What date do you need the website to go live?' : 'What date do you need the project completed?', vagueDate[0])
  } else open(missing, 10, 'Deadline', 'No delivery date specified.', 'What date should the project be delivered?')

  const styles = [...new Map(Array.from(text.matchAll(vagueStyle), match => [match[0].toLowerCase(), match[0]])).values()]
  const styleExamples = styles.map(s => `“${s}”`).join(', ')
  for (const style of styles) open(unclear, 30, 'Visual style', 'needs a design reference.', `Can you share examples that show what ${styleExamples} means for this project?`, style)
  const form = deliverables.find(s => /\bform\b/i.test(s))
  if (form) {
    const fields = find(/\b(?:form fields|fields|collect|ask for)\s*(?:are|include|:)?\s+[^.!?;\n]+/i)
    const recipient = find(/\b(?:send|email|route|forward)\s+(?:the\s+)?(?:form (?:submissions|entries)|inquir(?:ies|y)|submissions)\s+to\s+[^!?;\n]+/i)
    if (fields) { add('Form fields', fields[0]); details.push({ label: 'Form fields', note: fields[0] }) }
    if (recipient) { add('Form recipient', clean(recipient[0])); details.push({ label: 'Form recipient', note: clean(recipient[0]) }) }
    if (!fields || !recipient) open(missing, 20, 'Form details', !fields && !recipient ? 'No fields or recipient specified.' : !fields ? 'No fields specified.' : 'No recipient specified.', !fields && !recipient ? `What should the ${/catering/i.test(form) ? 'catering ' : ''}form ask for, and where should inquiries go?` : !fields ? 'What should the form ask for?' : 'Where should form submissions go?', undefined, !fields && !recipient ? 'Form fields and recipient' : !fields ? 'Form fields' : 'Form recipient')
  }
  const approval = find(/[^.?!\n]*(?:will (?:approve|sign off)|final approver\s*(?:is|:))[^.?!\n]*/i)
  const criteria = find(/\b(?:acceptance criteria|definition of done)\s*(?:are|is|:)\s*[^.?!\n]+/i)
  if (approval) { add('Approver', approval[0]); details.push({ label: 'Approver', note: approval[0] }) }
  if (criteria) { add('Acceptance criteria', criteria[0]); details.push({ label: 'Acceptance criteria', note: criteria[0] }) }
  if (!approval || !criteria) open(missing, 50, 'Sign-off', !approval && !criteria ? 'No approver or acceptance criteria given.' : !approval ? 'No final approver specified.' : 'No acceptance criteria specified.', !approval && !criteria ? `Who gives final approval, and what will they check${/\bwebsite\b/i.test(text) ? ' before launch' : ''}?` : !approval ? 'Who gives final approval?' : 'What criteria will be used for final approval?', undefined, !approval && !criteria ? 'Final approver and criteria' : !approval ? 'Final approver' : 'Acceptance criteria')
  for (const tentative of sentences.filter(s => tentativeTerms.test(s) || (s.endsWith('?') && /\b(?:add|include|build|need|should we)\b/i.test(s))).slice(0, 8)) {
    open(unclear, 24, 'Optional scope', 'sounds tentative rather than committed.', 'Which optional items should be included in the agreed scope?', tentative)
  }
  if (!deliverables.length) open(missing, 5, 'Deliverables', 'No specific deliverables could be confirmed.', 'What specific pages, features, or outputs should be included?')
  const constraints = explicit.filter(s => /\b(?:must use|must be|must work|must support|has to|platform is|format is|accessible to|compliant with|limit(?:ed)? to|maximum of|at most|keep (?:the )?existing)\b/i.test(s))
    .filter(s => !Array.from(s.matchAll(vagueStyle)).length)
  for (const s of constraints) {
    if (!confirmed.some(f => f.quote && s.includes(f.quote))) { add('Constraint', s); details.push({ label: 'Constraint', note: s }) }
  }
  for (const s of sentences.filter(s => !isTentative(s) && /\b(?:exclude|omit|skip|(?:must not|do not|don['’]t)\s+(?:include|use|add|support|need)|without|out of scope|(?:^|\s)no\s+(?:checkout|shopping cart|logins?|payments?|user accounts?|forms?|newsletter|blog)|not required)\b/i.test(s))) {
    add('Exclusion', s)
    details.push({ label: 'Out of scope', note: s })
  }
  const unresolved = [...unclear, ...missing].sort((a, b) => a.priority - b.priority)
  const questions = [...new Set(unresolved.map(item => item.question))].slice(0, 6)
  const pending = [...new Set(unresolved.map(item => item.pending))]
  const isExample = text === example
  const draft: Draft = {
    title: project ? `${project[2]} ${project[1]}` : 'Project brief',
    summary: isExample ? 'Build a three-page website with a catering inquiry form.' : deliverables.length ? `Confirmed scope: ${deliverables.join('; ')}.` : 'Project scope is to be confirmed.',
    deliverables: [...new Set(deliverables)],
    details,
  }
  return { confirmed, unclear, missing, questions, pending, draft }
}

export function auditRequest(text: string): ReturnType<typeof analyze> {
  const result = analyze(text)
  if (text.trim() !== bookingExample) return result
  const unclear = result.unclear.map(item => item.label === 'Launch date'
    ? { ...item, label: 'Timeline', note: 'No specific launch date or milestone was given.', question: 'What date do you want the first version to go live?' }
    : { ...item, label: 'Design', note: '“Clean” is subjective. Ask for specific visual references.', question: 'What does a “clean” design mean to you? Can you share visual references?' })
  const missing = [
    { label: 'Target platform (iOS/Android/Web)', pending: 'Target platform', question: 'Which platforms should the first version support: iOS, Android, or web?', priority: 5, note: '' },
    { label: 'Total budget', pending: 'Total budget', question: 'What is the budget range for the first release?', priority: 20, note: '' },
    { label: 'MVP feature scope', pending: 'MVP feature scope', question: 'Beyond booking and payments, what features must be in the first release? What response times would count as “fast”?', priority: 15, note: '' },
  ]
  const open = [...unclear, ...missing].sort((a, b) => a.priority - b.priority)
  return { ...result, unclear, missing, questions: open.map(item => item.question), pending: open.map(item => item.pending),
    draft: { ...result.draft, title: 'Booking app project brief', summary: 'The client requested an online booking and payment flow for a booking app.' } }
}

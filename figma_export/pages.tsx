import { useRef, useState, type ReactNode } from 'react'
import { Bell, Camera, Check, ChevronRight, Home, ListChecks, Mic, PlusCircle, Search, User, Inbox, Backpack, Smartphone, Wallet, KeyRound, Shirt, Headphones, Briefcase, MapPin, Clock, QrCode, Eye, Lock, Sparkles, ShieldCheck, Handshake, FileText, Package, Download, Flag, X, Info, Mail, Settings, BarChart3, Flame, LayoutDashboard, Users, Ticket, Share2, Heart, Trash2, Pencil, Plus, Upload, Navigation, Moon, Sun, WifiOff, Phone, Camera as Cam } from 'lucide-react'
import { Alert, Anno, Badge, Btn, Card, CaseTimeline, Chip, Field, Frame, ItemArt, Logo, Modal, QR, Ring, ScoreBar, Skel, Stepper, Tooltip, EmptyCard, Illo, cx, type Go } from './ui'
import { HomeScreen, ReportFlow, AIWorking, ResultsScreen, MatchCard, matches, agents, AgentItem, VoiceBtn, Dropzone, Shell } from './screens1'
import { DetailScreen, VerifyScreen, PickupScreen, CasesScreen, AdminScreen, AuthScreen, StateScreen } from './screens2'

const Section = ({ n, title, desc, children }: { n?: string; title: string; desc?: string; children: ReactNode }) => (
  <section className="mb-16" id={title.replace(/\W+/g, '-').toLowerCase()}>
    <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">{n && <span className="font-mono text-sm font-bold text-indigo2">{n}</span>}<h2 className="font-head text-2xl font-bold text-ink">{title}</h2>{desc && <p className="text-sm text-muted">{desc}</p>}</div>
    {children}
  </section>
)
const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-start gap-6">{children}</div>

/* ================= SCREENS ================= */
type Spec = { n: string; title: string; desc?: string; render: (d: boolean, dark?: boolean) => ReactNode; notes?: [Parameters<typeof Anno>[0], Parameters<typeof Anno>[0]?]; extra?: { title: string; render: (d: boolean) => ReactNode }[] }
const specs: Spec[] = [
  { n: '01', title: 'Landing / Home', render: (d) => <HomeScreen d={d} />, notes: [{ motion: 'Headline lines slide up 18px and fade in, stagger 0.08s, 800ms ease-out. Cards float in from below (0.35s delay). Background blobs drift in a 14s ease-in-out loop. “How it works” steps reveal one by one on scroll while the dotted SVG trail draws itself (stroke-dashoffset, 1.6s). Stats count up on enter.', reduced: 'Everything becomes a 300ms fade. Blobs freeze. Trail is fully drawn.', alt: 'Cards are buttons with visible text labels. Decorative blobs and floating chips are aria-hidden. Reading order: headline, cards, how it works, stats, track.' }] },
  { n: '02', title: 'Report Lost', desc: '4-step stepper', render: (d) => <ReportFlow d={d} step0={0} />, notes: [{ motion: 'Steps slide horizontally 300ms ease-out; progress bar fills with ease-out 700ms. Mic button shows a 5-bar waveform loop (1s ease-in-out).', reduced: 'Steps cross-fade; waveform replaced by static “Listening” label.', alt: 'Every input has a visible label. Photo preview alt text is the user’s description. Chips use aria-pressed.' }], extra: [
    { title: 'Step 1 — voice listening', render: (d) => <ReportFlow d={d} step0={0} /> },
    { title: 'Step 2 · Where and when', render: (d) => <ReportFlow d={d} step0={1} /> },
    { title: 'Step 3 · Extra details + AI tags', render: (d) => <ReportFlow d={d} step0={2} /> },
    { title: 'Step 4 · Review and submit', render: (d) => <ReportFlow d={d} step0={3} /> }] },
  { n: '03', title: 'Report Found', desc: 'same stepper + “Where is the item now?”', render: (d) => <ReportFlow d={d} kind="found" step0={2} />, extra: [{ title: 'Step 4 · Review', render: (d) => <ReportFlow d={d} kind="found" step0={3} /> }] },
  { n: '04', title: 'AI Working', render: (d) => <AIWorking d={d} at0={2} live />, notes: [{ motion: 'Agents run in sequence. waiting (grey) → working (pulsing indigo glow, 1.6s ease-in-out loop) → done (teal, checkmark pops 0.4s with overshoot). Dotted connector turns teal as each completes.', reduced: 'No pulse; the status badge text (Waiting / Working / Done) and icon change with a simple fade.', alt: 'List is aria-live=polite; each item announces “Matching Agent: done”. Status always has icon + text, not colour alone.' }], extra: [{ title: 'All done', render: (d) => <AIWorking d={d} at0={6} /> }] },
  { n: '05', title: 'Match Results', render: (d) => <ResultsScreen d={d} />, notes: [{ motion: 'Cards stagger in (0.1s apart, 800ms ease-out). Ring sweeps 0 → value over 1s while the number counts up.', reduced: 'Cards fade in; rings and numbers render at final value.', alt: 'Thumbnails are blurred: alt “Blurred photo of a found navy backpack. Details hidden until you verify.” Ring has aria-label “92 percent match”.' }], extra: [{ title: 'Loading skeletons', render: (d) => <ResultsScreen d={d} state0="loading" /> }, { title: 'No match found yet', render: (d) => <ResultsScreen d={d} state0="none" /> }] },
  { n: '06', title: 'Match Detail', render: (d) => <DetailScreen d={d} />, notes: [{ motion: 'Score bars grow left → right in sequence (0.15s apart, 900ms ease-out). Panel chevron rotates 300ms.', reduced: 'Bars appear at final width with a fade.', alt: 'Found photo alt: “lower half blurred until verified”. Bars are role=progressbar with value and a text explanation.' }], extra: [{ title: 'Panel collapsed', render: (d) => <DetailScreen d={d} open0={false} /> }] },
  { n: '07', title: 'Verification', desc: 'chat-style, private questions', render: (d) => <VerifyScreen d={d} idx0={1} />, notes: [{ motion: 'Question cards slide in quick (300ms). On success a small checkmark + confetti burst pops (400ms).', reduced: 'Cards fade; burst replaced by static checkmark.', alt: 'Chat is aria-live. Options are real buttons ≥ 48px. Attempts left is text + icon.' }], extra: [{ title: 'Short-text question', render: (d) => <VerifyScreen d={d} idx0={2} /> }, { title: 'Result · Verified', render: (d) => <VerifyScreen d={d} stage0="verified" /> }, { title: 'Result · Needs staff review', render: (d) => <VerifyScreen d={d} stage0="review" /> }, { title: 'Result · Failed', render: (d) => <VerifyScreen d={d} stage0="failed" /> }] },
  { n: '08', title: 'Pickup Pass', render: (d) => <PickupScreen d={d} />, notes: [{ motion: 'Ticket flips up from 40° and slides in (900ms ease-out). Countdown digits tick each second with a 200ms cross-fade.', reduced: 'Ticket fades in; timer updates without animation.', alt: 'QR alt: “Pickup QR code. Show this at the security desk.” Case ID is also printed in text for staff to type.' }] },
  { n: '09', title: 'My Cases', render: (d) => <CasesScreen d={d} />, extra: [{ title: 'Empty state', render: (d) => <CasesScreen d={d} empty /> }] },
  { n: '10', title: 'Admin Dashboard', desc: 'desktop-first', render: (d, dk) => <AdminScreen d={d} />, notes: [{ motion: 'KPI numbers count up 1.1s. Table rows fade/rise in 60ms stagger. Drawer slides from the right 400ms ease-out. Chart bars grow up.', reduced: 'All numbers final; drawer simply fades in.', alt: 'Table has caption + column scope. Risk is badge with icon + word. Drawer is role=dialog with a labelled close button.' }], extra: [{ title: 'Case drawer open', render: (d) => <AdminScreen d={d} drawer0 /> }] },
  { n: '11', title: 'Auth', desc: 'institutional email', render: (d) => <AuthScreen d={d} />, extra: [{ title: 'Sign-up · errors', render: (d) => <AuthScreen d={d} mode0="signup" state0="error" /> }, { title: 'Log in · success', render: (d) => <AuthScreen d={d} state0="success" /> }] },
  { n: '12', title: 'System states', desc: 'no internet, error, success', render: (d) => <StateScreen d={d} kind="offline" />, extra: [{ title: 'Error', render: (d) => <StateScreen d={d} kind="error" /> }, { title: 'Recovered success', render: (d) => <StateScreen d={d} kind="success" /> }] },
]
export function ScreensPage() {
  return (
    <div>
      <p className="mb-10 max-w-3xl text-[#475569]">Every key screen at 390px and 1440px. Frames are live: chips, steppers, tables and chat respond to clicks. Desktop frames are scaled to fit your window. Annotations under each frame describe motion, reduced-motion fallbacks and accessibility notes.</p>
      {specs.map((s) => (
        <Section key={s.n} n={s.n} title={s.title} desc={s.desc}>
          <div className="flex flex-wrap items-start gap-8"><Frame title={s.title} notes={s.notes?.[0]}>{s.render(false)}</Frame><Frame d title={s.title}>{s.render(true)}</Frame></div>
          {s.extra?.map((e) => <div key={e.title} className="mt-10"><div className="flex flex-wrap items-start gap-8"><Frame title={e.title}>{e.render(false)}</Frame><Frame d title={e.title}>{e.render(true)}</Frame></div></div>)}
        </Section>
      ))}
      <Section n="13" title="Dark mode" desc="Home, Match Results, Admin Dashboard">
        {[['Home', (d: boolean) => <HomeScreen d={d} />], ['Match Results', (d: boolean) => <ResultsScreen d={d} />], ['Admin Dashboard', (d: boolean) => <AdminScreen d={d} />]].map(([t, r]: any) => (
          <div key={t} className="mb-10 flex flex-wrap items-start gap-8"><Frame dark title={t}>{r(false)}</Frame><Frame d dark title={t}>{r(true)}</Frame></div>))}
      </Section>
    </div>
  )
}

/* ================= PROTOTYPE ================= */
const flow: [string, string][] = [['home', 'Home'], ['lost', 'Report Lost'], ['working', 'AI Working'], ['results', 'Match Results'], ['detail', 'Match Detail'], ['verify', 'Verification'], ['pickup', 'Pickup Pass']]
export function PrototypePage() {
  const [route, setRoute] = useState('home'), [d, setD] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const go: Go = (r) => { setRoute(r === 'success' ? 'successState' : r); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const screen = {
    home: <HomeScreen d={d} go={go} />, lost: <ReportFlow d={d} go={go} />, found: <ReportFlow d={d} kind="found" go={go} />, working: <AIWorking d={d} live go={go} />,
    results: <ResultsScreen d={d} go={go} />, detail: <DetailScreen d={d} go={go} />, verify: <VerifyScreen d={d} go={go} />, pickup: <PickupScreen d={d} go={go} />,
    cases: <CasesScreen d={d} go={go} />, auth: <AuthScreen d={d} go={go} />, successState: <StateScreen d={d} kind="success" go={go} />,
  }[route] ?? <HomeScreen d={d} go={go} />
  const idx = flow.findIndex(([k]) => k === route)
  return (
    <div ref={top} className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="font-head text-2xl font-bold text-[#0F172A]">Clickable prototype</h2><p className="text-sm text-[#475569]">Main flow: tap “I lost something”, continue through the steps, then verify. Nav bars work too.</p></div>
        <div className="flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#CBD5E1]">{[['Mobile 390', false], ['Desktop 1440', true]].map(([l, v]: any) => <button key={l} onClick={() => setD(v)} aria-pressed={d === v} className={cx('min-h-[44px] cursor-pointer rounded-lg px-4 text-sm font-semibold', d === v ? 'bg-[#3730A3] text-white' : 'text-[#475569]')}>{l}</button>)}</div>
      </div>
      <ol className="mb-6 flex flex-wrap items-center gap-1.5">{flow.map(([k, l], i) => (
        <li key={k} className="flex items-center gap-1.5"><button onClick={() => go(k)} aria-current={idx === i ? 'step' : undefined} className={cx('min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold', idx === i ? 'bg-[#3730A3] text-white' : idx > i ? 'bg-[#CCFBF1] text-[#0F766E]' : 'bg-white text-[#475569] ring-1 ring-[#CBD5E1]')}>{i + 1}. {l}</button>{i < 6 && <ChevronRight size={16} className="text-[#94A3B8]" aria-hidden />}</li>))}</ol>
      <div className={cx('flex', !d && 'justify-center')}><Frame key={route + d} d={d} title={flow.find(([k]) => k === route)?.[1] ?? route}>{screen}</Frame></div>
    </div>
  )
}

/* ================= COMPONENTS ================= */
export function ComponentsPage() {
  const states = ['default', 'hover', 'pressed', 'disabled', 'loading'] as const
  const variants = ['primary', 'secondary', 'ghost', 'danger'] as const
  const Lbl = ({ children }: { children: ReactNode }) => <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#64748B]">{children}</p>
  return (
    <div className="font-sans">
      <p className="mb-8 max-w-3xl text-[#475569]">Every component is built from CSS variables (colour, text, radius, shadow), 8px spacing and flex/grid auto-layout, so it maps 1:1 to Figma components with variants. Use the Light / Dark toggle at the top to see tokens swap.</p>
      <Section title="Buttons" desc="variant × state, min height 48px">
        <Card className="overflow-auto p-6"><table className="w-full text-left"><thead><tr><th />{states.map((s) => <th key={s} className="pb-3 font-mono text-xs text-muted">{s}</th>)}</tr></thead><tbody>{variants.map((v) => <tr key={v}><th className="pr-4 text-sm font-semibold capitalize text-ink">{v}</th>{states.map((s) => <td key={s} className="pb-4 pr-4"><Btn variant={v} state={s}>{v === 'danger' ? 'Delete' : 'Continue'}</Btn></td>)}</tr>)}</tbody></table>
          <div className="mt-2 flex flex-wrap gap-4"><Btn variant="amber" icon={<Package size={20} />}>I found something (amber, dark text)</Btn><Btn icon={<Search size={20} />}>With icon</Btn></div></Card>
        <Anno motion="Magnetic hover: button drifts up to 6px toward the cursor, 250ms ease-out. Press: scale .97, 200ms." reduced="No drift or scale; only colour/brightness change." />
      </Section>
      <Section title="Input fields" desc="default, focus, error, success">
        <Card className="grid gap-6 p-6 md:grid-cols-2"><Field label="Default" placeholder="Describe your item" hint="Helper text sits here." /><Field label="Focus" force="focus" defaultValue="Navy backpack" hint="2px indigo ring with 2px offset." /><Field label="Error" defaultValue="mia@gmail" error="That email looks incomplete. Try name@university.edu." /><Field label="Success" defaultValue="mia@campus.edu" success="Looks good" /></Card>
      </Section>
      <Section title="Upload dropzone, voice input, chips">
        <div className="grid gap-6 md:grid-cols-2"><Card className="p-6"><Lbl>Dropzone · default / drag-over</Lbl><div className="space-y-4"><Dropzone d /><Dropzone d drag /></div></Card>
          <Card className="space-y-6 p-6"><div><Lbl>Voice input · idle / listening</Lbl><div className="flex flex-wrap gap-3"><VoiceBtn /><VoiceBtn on /></div></div>
            <div><Lbl>Chips · default / selected / removable</Lbl><div className="flex flex-wrap gap-2"><Chip icon={<Backpack size={16} />}>Bags</Chip><Chip active>Keys</Chip><Chip active onRemove={() => {}}>navy blue</Chip></div></div>
            <div><Lbl>Status badges</Lbl><div className="flex flex-wrap gap-2"><Badge tone="success">Verified</Badge><Badge tone="info">Matched</Badge><Badge tone="warn">Needs review</Badge><Badge tone="danger">High risk</Badge><Badge tone="neutral">Waiting</Badge></div></div></Card></div>
      </Section>
      <Section title="Confidence ring and score bar">
        <Card className="flex flex-wrap items-center gap-10 p-6"><Ring value={92} size={104} /><Ring value={74} size={72} /><Ring value={51} size={56} /><div className="w-72 space-y-4"><ScoreBar label="Visual" value={95} note="Same shape, colour and zip." /><ScoreBar label="Time" value={60} note="Found a few hours later." delay={0.15} /></div></Card>
      </Section>
      <Section title="Match card" desc="mobile row / desktop tile">
        <Row><div className="w-[358px]"><MatchCard m={matches[0]} d={false} /></div><div className="w-[300px]"><MatchCard m={matches[1]} d /></div></Row>
      </Section>
      <Section title="Agent timeline item" desc="waiting, working, done">
        <Card className="max-w-md p-5"><ul>{(['done', 'working', 'waiting'] as const).map((s, i) => <AgentItem key={s} a={agents[i + 1]} status={s} last={i === 2} />)}</ul></Card>
      </Section>
      <Section title="Stepper">
        <Card className="space-y-8 p-6"><div className="max-w-sm"><Stepper steps={['Describe it', 'Where and when', 'Extra details', 'Review and submit']} current={1} /></div><Stepper d steps={['Describe it', 'Where and when', 'Extra details', 'Review and submit']} current={2} /></Card>
      </Section>
      <Section title="Toast, alert and modal">
        <div className="grid gap-6 md:grid-cols-2"><div className="space-y-3"><Alert tone="success" title="Report sent" toast>We’ve started the search.</Alert><Alert tone="info" title="Heads up">Photos stay blurred until you verify.</Alert><Alert tone="warn" title="Slow connection">We’ll keep trying.</Alert><Alert tone="danger" title="Couldn’t send">Check your connection and try again.</Alert></div>
          <Modal title="Leave this report?" actions={<><Btn variant="secondary" full>Keep editing</Btn><Btn variant="danger" full>Discard</Btn></>}>Your draft will be deleted. This can’t be undone.</Modal></div>
      </Section>
      <Section title="Side drawer · QR pass · case timeline">
        <div className="grid gap-6 lg:grid-cols-3"><div className="relative h-[360px] overflow-hidden rounded-2xl bg-[#0F172A]/40"><aside className="absolute inset-y-0 right-0 w-[78%] bg-surface p-5 shadow-2xl"><div className="flex justify-between"><b className="font-head text-ink">Case TB-4821</b><X size={20} className="text-muted" /></div><Skel className="mt-4 h-24 w-full" /><Skel className="mt-3 h-4 w-3/4" /><Skel className="mt-2 h-4 w-1/2" /><Btn full className="mt-6">Approve</Btn></aside></div>
          <Card className="p-5 text-center"><QR size={150} /><p className="mt-2 font-mono font-bold tracking-widest text-ink">TB-4821-QX</p><p className="font-mono text-sm text-brand">Valid for 23:59:10</p></Card>
          <Card className="flex items-center p-5"><div className="w-full"><CaseTimeline at={2} /></div></Card></div>
      </Section>
      <Section title="Data table and KPI card">
        <div className="grid gap-6 lg:grid-cols-[1fr_260px]"><Card className="overflow-auto"><table className="w-full text-left text-sm"><thead className="border-b border-line bg-bg text-muted"><tr>{['Case', 'Item', 'Confidence', 'Risk'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{[['TB-4821', 'Navy backpack', '92%', 'success'], ['TB-4766', 'Brown wallet', '61%', 'danger']].map(([a, b, c, t]: any) => <tr key={a} className="border-b border-line last:border-0"><td className="px-4 py-3 font-mono text-ink">{a}</td><td className="px-4 py-3 text-ink">{b}</td><td className="px-4 py-3 font-mono text-ink">{c}</td><td className="px-4 py-3"><Badge tone={t}>{t === 'danger' ? 'High risk' : 'Low risk'}</Badge></td></tr>)}</tbody></table></Card>
          <Card className="p-5"><div className="flex justify-between"><p className="text-sm font-medium text-muted">Recovery rate</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/15 text-tealink"><Handshake size={20} /></span></div><p className="mt-2 font-head text-4xl font-bold text-ink">87%</p><p className="text-sm text-muted">Up 4% this week</p></Card></div>
      </Section>
      <Section title="Navigation" desc="mobile bottom nav + desktop sidebar">
        <Row><nav className="grid w-[358px] grid-cols-4 rounded-2xl border border-line bg-surface px-2 pb-3 pt-1.5 shadow-card">{[[Home, 'Home'], [PlusCircle, 'Report'], [ListChecks, 'My cases'], [User, 'Account']].map(([I, l]: any, i) => <span key={l} className={cx('flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-medium', i === 1 ? 'text-brand' : 'text-muted')}><span className={cx('flex h-8 w-14 items-center justify-center rounded-full', i === 1 && 'bg-soft')}><I size={24} /></span>{l}</span>)}</nav>
          <aside className="w-[248px] rounded-2xl border border-line bg-surface p-4 shadow-card"><Logo />{[[LayoutDashboard, 'Overview'], [ListChecks, 'Review queue'], [Flame, 'Hotspots'], [BarChart3, 'Analytics']].map(([I, l]: any, i) => <p key={l} className={cx('mt-1 flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-medium', i === 1 ? 'mt-3 bg-soft text-brand' : 'text-muted')}><I size={20} />{l}</p>)}</aside></Row>
      </Section>
      <Section title="Empty-state cards" desc="detective magnifier, lonely backpack, happy handshake">
        <div className="grid gap-6 md:grid-cols-3"><EmptyCard illo="magnifier" title="No match yet" text="We’ll keep looking." /><EmptyCard illo="backpack" title="No cases yet" text="Nothing lost. Nice." /><EmptyCard illo="handshake" title="Recovered" text="Welcome back." /></div>
      </Section>
      <Section title="Skeleton loaders and tooltip">
        <Row><Card className="w-[340px] space-y-3 p-4"><Skel className="h-32 w-full" /><Skel className="h-5 w-40" /><Skel className="h-4 w-56" /></Card>
          <Card className="flex w-[340px] items-center gap-4 p-4"><Skel className="h-16 w-16 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skel className="h-5 w-32" /><Skel className="h-4 w-full" /></div></Card>
          <div className="pt-12"><Tooltip show text="Why 92%? Look, colour, place and time all agree."><button className="min-h-[44px] rounded-xl bg-surface px-4 font-medium text-brand ring-1 ring-line"><Info size={16} className="mr-1 inline" />What’s this?</button></Tooltip></div></Row>
      </Section>
    </div>
  )
}

/* ================= STYLE GUIDE ================= */
const sw: [string, string, string, string][] = [
  ['Deep Indigo', '#3730A3', 'Primary', 'White 10.6:1'], ['Primary Light', '#6366F1', 'Accents, focus ring', 'White 4.5:1 (large/bold only)'], ['Accent Amber', '#F59E0B', 'Found, highlights', 'Ink on amber 8.6:1. Never white'],
  ['Success Teal', '#0D9488', 'Fills, icons', 'Text uses #0F766E 5.5:1'], ['Warning', '#D97706', 'Fills, icons', 'Text uses #92400E'], ['Danger', '#DC2626', 'Errors', 'White 4.8:1'],
  ['Background', '#F8FAFC', 'Page', ''], ['Surface', '#FFFFFF', 'Cards', ''], ['Ink', '#0F172A', 'Body text', '17.8:1 on bg'], ['Muted', '#475569', 'Secondary text', '7.4:1 on bg'], ['Border', '#E2E8F0', 'Dividers', ''],
]
const dk: [string, string][] = [['Background', '#0B1020'], ['Surface', '#151B30'], ['Ink', '#E6EAF5'], ['Muted', '#A3AED0'], ['Border', '#263050'], ['Brand text', '#A5B4FC']]
export function StyleGuidePage() {
  const [dark, setDark] = useState(false)
  return (
    <div className="font-sans">
      <Section title="Colour" desc="variables · toggle swaps light/dark">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">{sw.map(([n, h, u, c]) => <div key={n} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm"><div className="h-20" style={{ background: h }} /><div className="p-3"><p className="text-sm font-semibold text-[#0F172A]">{n}</p><p className="font-mono text-xs text-[#475569]">{h}</p><p className="mt-1 text-xs text-[#475569]">{u}</p>{c && <p className="text-[11px] text-[#0F766E]">{c}</p>}</div></div>)}</div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5"><p className="font-semibold text-[#0F172A]">Signature gradient</p><div className="grad mt-3 h-20 rounded-xl" /><p className="mt-2 text-sm text-[#475569]">#3730A3 → #6366F1 → #F59E0B. Hero, confidence ring, primary CTA only. On the CTA button the amber is a bottom glow so white text never touches amber.</p></div>
          <div className="rounded-2xl bg-[#0B1020] p-5"><p className="font-semibold text-[#E6EAF5]">Dark mode variables</p><div className="mt-3 flex flex-wrap gap-3">{dk.map(([n, h]) => <div key={n}><div className="h-12 w-20 rounded-lg ring-1 ring-white/20" style={{ background: h }} /><p className="mt-1 text-xs text-[#E6EAF5]">{n}</p><p className="font-mono text-[11px] text-[#A3AED0]">{h}</p></div>)}</div></div>
        </div>
      </Section>
      <Section title="Typography" desc="Sora · Inter · JetBrains Mono">
        <Card className="space-y-4 p-8">{[['Display', 'font-head text-[68px] font-extrabold leading-none', '68/72 Sora 800'], ['H1', 'font-head text-4xl font-bold', '36/40 Sora 700'], ['H2', 'font-head text-2xl font-bold', '24/32 Sora 700'], ['H3', 'font-head text-lg font-semibold', '18/28 Sora 600'], ['Body L', 'text-lg', '18/28 Inter 400'], ['Body', 'text-base', '16/24 Inter 400'], ['Small', 'text-sm text-muted', '14/20 Inter 400'], ['Mono ID', 'font-mono text-xl font-bold tracking-[.12em]', '20 JetBrains Mono 700']].map(([l, c, s]) => <div key={l} className="flex items-baseline gap-6 border-b border-line pb-3 last:border-0"><span className="w-20 shrink-0 font-mono text-xs text-muted">{l}</span><span className={cx('flex-1 text-ink', c)}>{l === 'Mono ID' ? 'TB-4821-QX' : 'Lost it? We’ll find the trail.'}</span><span className="hidden text-xs text-muted md:block">{s}</span></div>)}</Card>
      </Section>
      <Section title="Spacing, radius and shadows">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-5"><p className="mb-3 font-semibold text-ink">8px grid</p>{[8, 16, 24, 32, 48, 64].map((n) => <div key={n} className="mb-2 flex items-center gap-3"><span className="w-8 font-mono text-xs text-muted">{n}</span><span className="h-3 rounded bg-indigo2" style={{ width: n * 2 }} /></div>)}</Card>
          <Card className="p-5"><p className="mb-3 font-semibold text-ink">Radius</p><div className="flex flex-wrap items-end gap-4">{[['Card 16', 16], ['Button 12', 12], ['Pill', 999]].map(([l, r]: any) => <div key={l} className="text-center"><div className="h-16 w-20 border-2 border-indigo2 bg-soft" style={{ borderRadius: r }} /><p className="mt-1 text-xs text-muted">{l}</p></div>)}</div></Card>
          <Card className="p-5"><p className="mb-3 font-semibold text-ink">Soft layered shadows</p><div className="grid grid-cols-3 gap-3">{['0 1px 2px rgba(15,23,42,.06)', '0 8px 24px -8px rgba(15,23,42,.14)', '0 24px 48px -16px rgba(55,48,163,.3)'].map((s, i) => <div key={i} className="flex h-20 items-center justify-center rounded-xl bg-surface text-xs text-muted" style={{ boxShadow: s }}>L{i + 1}</div>)}</div><div className="glass mt-4 rounded-xl p-3 text-sm text-ink">Glass: blur 16, 62% surface</div></Card>
        </div>
      </Section>
      <Section title="Icons" desc="Lucide outline, 24px, 2px stroke">
        <Card className="grid grid-cols-4 gap-4 p-6 md:grid-cols-8">{[[Search, 'Search'], [Camera, 'Camera'], [Mic, 'Voice'], [MapPin, 'Place'], [Clock, 'Time'], [QrCode, 'QR'], [ShieldCheck, 'Safe'], [Handshake, 'Handoff'], [Bell, 'Notify'], [Sparkles, 'AI'], [Lock, 'Private'], [Eye, 'Preview'], [Backpack, 'Bags'], [Smartphone, 'Phones'], [Wallet, 'Wallets'], [KeyRound, 'Keys']].map(([I, l]: any) => <div key={l} className="flex flex-col items-center gap-2"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand"><I size={24} /></span><span className="text-xs text-muted">{l}</span></div>)}</Card>
      </Section>
      <Section title="Accessibility" desc="built into every component">
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5"><p className="font-semibold text-ink">Focus ring</p><div className="mt-4 flex gap-4"><Btn className="outline-2 outline-offset-2 outline-indigo2">Focused primary</Btn><Btn variant="secondary" className="outline-2 outline-offset-2 outline-indigo2">Focused</Btn></div><p className="mt-3 text-sm text-muted">2px indigo outline, 2px offset, on every interactive element.</p></Card>
          <Card className="p-5"><p className="font-semibold text-ink">Status never by colour alone</p><div className="mt-4 flex flex-wrap gap-2"><Badge tone="success">Verified</Badge><Badge tone="warn">Needs review</Badge><Badge tone="danger">Failed</Badge></div><p className="mt-3 text-sm text-muted">Icon + label + colour. 44px minimum tap targets. Amber always carries dark ink text.</p></Card>
        </div>
      </Section>
      <Section title="Motion spec" desc="to be built later with GSAP">
        <Card className="overflow-auto"><table className="w-full text-left text-sm"><thead className="border-b border-line bg-bg text-muted"><tr>{['Where', 'Animation', 'Timing / easing', 'Reduced motion'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{[
          ['Page load', 'Headline lines slide up + fade, stagger 0.08s; cards float in; blobs drift', '800ms ease-out; blobs 14s ease-in-out loop', 'Fade 300ms; blobs static'],
          ['Scroll', 'How-it-works steps reveal one by one; dotted trail draws (SVG stroke)', '700ms ease-out per step; trail 1.6s', 'All visible; trail fully drawn'],
          ['Buttons', 'Magnetic hover; soft scale on press', '250ms ease-out; scale .97 200ms', 'Colour change only'],
          ['Stepper', 'Horizontal slide; progress bar fills with easing', '300ms slide; 700ms fill', 'Cross-fade'],
          ['AI Working', 'waiting → working (pulsing glow) → done (check pop), sequential', 'Pulse 1.6s ease-in-out; pop 400ms', 'No pulse; text status change'],
          ['Match cards', 'Stagger in; ring 0 → value; number counts up', '100ms stagger; 1s count', 'Final values, fade'],
          ['Match detail', 'Score bars grow left → right in sequence', '900ms ease-out, 150ms apart', 'Fade'],
          ['Verification', 'Question cards slide; success burst', '300ms; 400ms', 'Fade; static check'],
          ['QR pass', 'Ticket flips/slides up; timer ticks smoothly', '900ms ease-out; 1s tick', 'Fade; no tick animation'],
          ['Admin', 'KPI count-up; rows fade in; drawer slides from right', '1.1s; 60ms stagger; 400ms', 'Final numbers; fade'],
        ].map((r) => <tr key={r[0]} className="border-b border-line align-top last:border-0">{r.map((c, i) => <td key={i} className={cx('px-4 py-3', i === 0 ? 'font-semibold text-ink' : 'text-muted')}>{c}</td>)}</tr>)}</tbody></table></Card>
        <p className="mt-3 text-sm text-[#475569]">Micro-interactions 200 to 400ms, entrances 600 to 900ms. Ease-out for entrances, ease-in-out for loops. The prototype already uses CSS versions that respect <span className="font-mono">prefers-reduced-motion</span>.</p>
      </Section>
    </div>
  )
}

import { useEffect, useState, type ReactNode } from 'react'
import {
  AlertTriangle, ArrowLeft, ArrowRight, BarChart3, Bell, Check, CheckCircle2, ChevronDown, Clock, Download, Eye, FileText, Flag, Handshake, LayoutDashboard, ListChecks, Lock, LogIn, Mail,
  MapPin, MessageCircleQuestion, Palette, PartyPopper, Search, Settings, ShieldCheck, ShieldAlert, Sparkles, Ticket, User, Wallet, WifiOff, X, XCircle, Send, Flame, Users, ScrollText, Radar, Backpack, Smartphone, KeyRound,
} from 'lucide-react'
import { Alert, Badge, Btn, Card, CampusMap, CaseTimeline, EmptyCard, Field, Illo, ItemArt, Logo, QR, Ring, ScoreBar, cx, useCount, Blobs, type Go, type Kind, type Tone } from './ui'
import { Page, Shell } from './screens1'
import { useAuth } from './app/AuthProvider'
import { localMatches, localReportsForOwner } from './app/mockStore'

/* ---------- 6. Match detail ---------- */
export function DetailScreen({ d, go, open0 = true }: { d: boolean; go?: Go; open0?: boolean }) {
  const [open, setOpen] = useState(open0)
  const rows: [string, number, string, any][] = [['Visual', 95, 'Same shape, colour and zip layout.', Eye], ['Description', 90, 'Both mention navy blue and a yellow keyring.', FileText], ['Location', 88, 'Found 40 metres from where you lost it.', MapPin], ['Time', 94, 'Handed in 25 minutes after you lost it.', Clock]]
  return (
    <Shell d={d} tab="lost" go={go}>
      <Page d={d} w={980}>
        <button onClick={() => go?.('results')} className="mb-3 flex min-h-[44px] cursor-pointer items-center gap-2 font-medium text-brand"><ArrowLeft size={20} aria-hidden />All matches</button>
        <div className="flex items-center justify-between gap-4">
          <div><h1 className={cx('font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>Navy backpack</h1><p className="mt-1 text-muted">Found today at 2:10 pm, Library Level 2</p></div>
          <Ring value={92} size={d ? 104 : 84} />
        </div>
        <div className={cx('mt-6 grid gap-4', d ? 'grid-cols-2 gap-6' : 'grid-cols-2')}>
          <Card className="overflow-hidden"><p className="px-4 pt-3 text-sm font-semibold text-muted">Your report</p><ItemArt kind="backpack" className={cx('m-3 rounded-xl', d ? 'h-72' : 'h-36')} label="Your uploaded photo: a navy backpack with a yellow keyring." /><p className="px-4 pb-4 text-sm text-ink">Navy backpack, yellow keyring</p></Card>
          <Card className="overflow-hidden"><p className="px-4 pt-3 text-sm font-semibold text-muted">Found item</p><ItemArt kind="backpack" partial className={cx('m-3 rounded-xl', d ? 'h-72' : 'h-36')} label="Photo of the found backpack. The lower half is blurred until you verify ownership." /><p className="px-4 pb-4 text-sm text-ink">Navy backpack, keyring <span className="text-muted">(hidden)</span></p></Card>
        </div>
        <Card className="mt-6">
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[64px] w-full cursor-pointer items-center gap-3 px-5 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-brand"><Sparkles size={20} aria-hidden /></span>
            <span className="flex-1 font-head font-semibold text-ink">Why we think it’s a match</span><ChevronDown className={cx('transition duration-300', open && 'rotate-180')} aria-hidden />
          </button>
          {open && <div className="space-y-5 border-t border-line p-5">{rows.map(([l, v, n, I], i) => <ScoreBar key={l} label={l} value={v} note={n} delay={i * 0.15} icon={<I size={18} className="text-brand" aria-hidden />} />)}</div>}
        </Card>
        <div className={cx('mt-6 flex gap-3', d ? 'items-center justify-between' : 'flex-col')}>
          <p className="flex items-center gap-2 text-sm text-muted"><Clock size={16} aria-hidden />Takes about 2 minutes. 4 quick questions.</p>
          <div className={cx('flex gap-3', !d && 'flex-col')}><Btn variant="ghost">Not mine</Btn><Btn onClick={() => go?.('verify')} icon={<ShieldCheck size={20} />} className="min-w-[240px]">Verify it’s mine</Btn></div>
        </div>
      </Page>
    </Shell>
  )
}

/* ---------- 7. Verification ---------- */
const qs: { q: string; h: string; opts?: string[] }[] = [
  { q: 'What colour is the lining inside the main pocket?', h: 'Think about when you last opened it.', opts: ['Grey', 'Orange', 'Black', 'I’m not sure'] },
  { q: 'Which keyring is attached to the zip?', h: 'Pick the closest match.', opts: ['Yellow duck', 'Metal star', 'Leather tag', 'I’m not sure'] },
  { q: 'What’s written on the tag inside? (first word only)', h: 'We won’t show you the answer, so type it as you remember.' },
  { q: 'What was in the front pocket?', h: 'Last one. You’re doing great.', opts: ['Earbuds', 'Notebook', 'Umbrella', 'I’m not sure'] },
]
export function VerifyScreen({ d, go, stage0 = 'ask', idx0 = 0 }: { d: boolean; go?: Go; stage0?: 'ask' | 'verified' | 'review' | 'failed'; idx0?: number }) {
  const [idx, setIdx] = useState(idx0), [ans, setAns] = useState<string[]>(qs.slice(0, idx0).map((_, i) => ['Grey', 'Yellow duck', 'Mia'][i]))
  const [txt, setTxt] = useState(''), [stage, setStage] = useState(stage0)
  const attempts = stage === 'failed' ? 0 : 3
  const answer = (a: string) => {
    const all = [...ans, a]; setAns(all); setTxt('')
    if (all.length === qs.length) setStage(all.filter((x) => x === 'I’m not sure').length >= 2 ? 'review' : 'verified'); else setIdx(all.length)
  }
  const Bubble = ({ me, children }: { me?: boolean; children: ReactNode }) => (
    <div className={cx('rise flex gap-3', me && 'flex-row-reverse')}>
      <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', me ? 'bg-soft text-brand' : 'grad text-white')} aria-hidden>{me ? <User size={18} /> : <MessageCircleQuestion size={18} />}</span>
      <div className={cx('max-w-[85%] rounded-2xl px-4 py-3', me ? 'rounded-tr-sm bg-indigo text-white' : 'rounded-tl-sm border border-line bg-surface text-ink shadow-sm')}>{children}</div>
    </div>)
  const res = {
    verified: { I: CheckCircle2, tone: 'success' as Tone, t: 'You’re verified', s: 'Those answers match. Your pickup pass is ready.', cta: 'Get my pickup pass' },
    review: { I: ShieldAlert, tone: 'warn' as Tone, t: 'A person will take a look', s: 'We couldn’t be fully sure, so the security desk will review within about 2 hours. We’ll message you.', cta: 'Track my case' },
    failed: { I: XCircle, tone: 'danger' as Tone, t: 'We couldn’t verify this one', s: 'Those answers didn’t match, and you’re out of attempts. This may not be your item. Your other matches are still open.', cta: 'Back to my matches' },
  }
  return (
    <Shell d={d} tab="lost" go={go}>
      <Page d={d} w={680}>
        <div className="flex items-center justify-between"><h1 className={cx('font-bold text-ink', d ? 'text-3xl' : 'text-2xl')}>Quick private check</h1>
          <Badge tone={attempts > 1 ? 'info' : 'danger'} icon={<ShieldCheck size={14} />}>{attempts} of 3 attempts left</Badge></div>
        {stage === 'ask' && <div className="mt-4"><div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold text-brand">Question {idx + 1} of {qs.length}</span><span className="text-muted">About 1 minute left</span></div>
          <div className="h-2 rounded-full bg-line" role="progressbar" aria-valuenow={(idx / qs.length) * 100} aria-valuemin={0} aria-valuemax={100} aria-label="Verification progress"><div className="h-full rounded-full bg-gradient-to-r from-indigo to-indigo2 transition-[width] duration-500" style={{ width: `${(idx / qs.length) * 100}%` }} /></div></div>}
        <div className="mt-6 space-y-4" aria-live="polite">
          <Bubble>Hi, I’m the Interrogator Agent. I’ll ask a few things only the real owner would know. <span className="text-muted">Nothing here is shown publicly.</span></Bubble>
          {qs.slice(0, stage === 'ask' ? idx : stage === 'failed' ? 2 : qs.length).map((q, i) => <div key={i} className="space-y-4"><Bubble>{q.q}</Bubble><Bubble me>{ans[i] ?? 'Navy'}</Bubble></div>)}
          {stage === 'ask' && (
            <div key={idx} className="rise space-y-3">
              <Bubble><p className="font-semibold">{qs[idx].q}</p><p className="mt-1 text-sm text-muted">{qs[idx].h}</p></Bubble>
              <div className="pl-12">
                {qs[idx].opts ? <div className="grid gap-2 sm:grid-cols-2">{qs[idx].opts!.map((o) => <button key={o} onClick={() => answer(o)} className="min-h-[48px] cursor-pointer rounded-xl border-2 border-line bg-surface px-4 text-left font-medium text-ink transition hover:border-indigo2 hover:bg-soft active:scale-[.98]">{o}</button>)}</div>
                  : <form onSubmit={(e) => { e.preventDefault(); txt.trim() && answer(txt.trim()) }} className="flex items-start gap-2"><Field className="flex-1" label="Your answer" placeholder="Type here" value={txt} onChange={(e: any) => setTxt(e.target.value)} hint="Short is fine. Case doesn’t matter." /><Btn type="submit" className="mt-[30px] w-12 px-0" aria-label="Send answer"><Send size={20} /></Btn></form>}
              </div>
            </div>)}
          {stage === 'failed' && <><Bubble>{qs[2].q}</Bubble><Bubble me>Alex</Bubble></>}
        </div>
        {stage !== 'ask' && (() => { const r = res[stage]; const I = r.I; return (
          <div className="rise relative mt-6" role="status">
            <Card className="relative overflow-hidden p-6 text-center">
              {stage === 'verified' && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} aria-hidden className="pop absolute left-1/2 top-12 h-2.5 w-2.5 rounded-full" style={{ background: ['#F59E0B', '#6366F1', '#0D9488', '#3730A3'][i % 4], transform: `translate(${Math.cos(i * 0.785) * 70}px, ${Math.sin(i * 0.785) * 56}px)`, animationDelay: `${i * 0.04}s` }} />)}
              <span className={cx('pop mx-auto flex h-16 w-16 items-center justify-center rounded-full', stage === 'verified' ? 'bg-teal text-white' : stage === 'review' ? 'bg-warn text-white' : 'bg-danger text-white')}><I size={32} aria-hidden /></span>
              <h2 className="mt-4 text-2xl font-bold text-ink">{r.t}</h2><p className="mx-auto mt-2 max-w-md text-muted">{r.s}</p>
              <div className="mt-3"><Badge tone={r.tone}>{stage === 'verified' ? 'Verified' : stage === 'review' ? 'Needs staff review' : 'Not verified'}</Badge></div>
              <Btn full={!d} className="mt-6" variant={stage === 'failed' ? 'secondary' : 'primary'} onClick={() => go?.(stage === 'verified' ? 'pickup' : stage === 'review' ? 'cases' : 'results')} icon={<ArrowRight size={20} />}>{r.cta}</Btn>
            </Card>
          </div>) })()}
        <p className="mt-6 flex items-start gap-2 text-sm text-muted"><Lock size={16} className="mt-0.5 shrink-0" aria-hidden />Answers are encrypted and only used for this check.</p>
      </Page>
    </Shell>
  )
}

/* ---------- 8. Pickup pass ---------- */
export function PickupScreen({ d, go }: { d: boolean; go?: Go }) {
  const [sec, setSec] = useState(24 * 3600 - 1)
  useEffect(() => { const t = setInterval(() => setSec((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [])
  const p = (n: number) => String(n).padStart(2, '0')
  return (
    <Shell d={d} tab="cases" go={go}>
      <div className="topo relative overflow-hidden"><Blobs />
        <Page d={d} w={900}>
          <div className="relative mb-6 text-center"><Badge tone="success">Verified</Badge><h1 className={cx('mt-3 font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>Your pickup pass</h1><p className="mt-1 text-muted">Show this at the desk. Bring a photo ID.</p></div>
          <div className={cx('relative grid gap-6', d && 'grid-cols-[420px_1fr] items-start')}>
            <div className="flip mx-auto w-full max-w-[420px]">
              <div className="glass overflow-hidden rounded-[28px] shadow-card">
                <div className="grad p-5 text-white"><div className="flex items-center justify-between"><span className="flex items-center gap-2 font-head font-bold"><Ticket size={20} aria-hidden />Pickup pass</span><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Navy backpack</span></div></div>
                <div className="relative bg-surface px-6 pb-6 pt-6 text-center">
                  <div className="mx-auto w-fit rounded-2xl border border-line p-3 shadow-sm"><QR seed={11} size={d ? 220 : 200} /></div>
                  <p className="mt-4 font-mono text-xl font-bold tracking-[.12em] text-ink">TB-4821-QX</p>
                  <div className="absolute inset-x-5 top-0 -translate-y-1/2 border-t-2 border-dashed border-white/60" aria-hidden />
                  <div className="mt-4 rounded-xl bg-soft p-3" role="timer" aria-label="Pass validity"><p className="text-xs font-medium text-muted">Valid for</p><p className="font-mono text-2xl font-bold text-brand">{p(Math.floor(sec / 3600))}:{p(Math.floor(sec / 60) % 60)}:{p(sec % 60)}</p></div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3"><Btn variant="secondary" icon={<Wallet size={20} />}>Add to wallet</Btn><Btn variant="secondary" icon={<Download size={20} />}>Save</Btn></div>
            </div>
            <Card className="p-5">
              <h2 className="font-head text-xl font-semibold text-ink">Where to collect</h2>
              <p className="mt-1 flex items-center gap-2 font-medium text-ink"><MapPin size={18} className="text-brand" aria-hidden />Library Security Desk, Ground floor</p>
              <div className="mt-4"><CampusMap pin="Library" height={d ? 230 : 160} /></div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl bg-bg p-3"><dt className="text-muted">Desk hours</dt><dd className="font-semibold text-ink">Mon to Fri, 9am to 5pm</dd></div><div className="rounded-xl bg-bg p-3"><dt className="text-muted">Walk from you</dt><dd className="font-semibold text-ink">About 4 minutes</dd></div></dl>
              <Alert tone="info" title="Can’t make it today?">Your pass stays valid for 24 hours. We can extend it, just ask.</Alert>
            </Card>
          </div>
        </Page>
      </div>
    </Shell>
  )
}

/* ---------- 9. My cases ---------- */
export function CasesScreen({ d, go, empty }: { d: boolean; go?: Go; empty?: boolean }) {
  const { user } = useAuth()
  const reports = localReportsForOwner(user?.email)
  const cases = reports.map((report) => {
    const hasMatches = localMatches(report.id).length > 0
    const kind: Kind = report.category === 'Phones' ? 'phone'
      : report.category === 'Wallets & cards' ? 'wallet'
        : report.category === 'Keys' ? 'keys'
          : report.category === 'Electronics' ? 'headphones'
            : 'backpack'
    return {
      id: report.id,
      t: report.title,
      kind,
      at: hasMatches ? 1 : 0,
      tone: hasMatches ? 'info' as const : 'neutral' as const,
      s: hasMatches ? 'Possible match' : 'Reported',
      note: hasMatches
        ? report.kind === 'lost' ? 'A found item may match your report.' : 'A lost-item report may match this item.'
        : `Searching campus reports for ${report.category.toLowerCase()}.`,
      canViewMatches: report.kind === 'lost' && hasMatches,
    }
  })
  const isEmpty = empty ?? cases.length === 0
  return (
    <Shell d={d} tab="cases" go={go}>
      <Page d={d} w={860}>
        <h1 className={cx('font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>My cases</h1><p className="mt-1 text-muted">{isEmpty ? 'Nothing here yet.' : 'We’ll keep these updated for you.'}</p>
        {isEmpty ? <div className="mt-6"><EmptyCard illo="backpack" title="No cases yet. Long may it last." text="If you lose or find something, start a report and we’ll track it here." action={<Btn onClick={() => go?.('lost')}>Report something lost</Btn>} secondary={<Btn variant="secondary" onClick={() => go?.('found')}>I found something</Btn>} /></div> :
          <div className="mt-6 space-y-4">{cases.map((c, i) => (
            <Card key={c.id} className="rise p-5" style={{ ['--d' as any]: `${i * 0.08}s` } as any}>
              <div className="flex items-center gap-4"><ItemArt kind={c.kind} className="h-14 w-14 shrink-0 rounded-xl" /><div className="min-w-0 flex-1"><h2 className="truncate font-head text-lg font-semibold text-ink">{c.t}</h2><p className="font-mono text-sm text-muted">{c.id}</p></div><Badge tone={c.tone}>{c.s}</Badge></div>
              <div className="mt-5"><CaseTimeline at={c.at} /></div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm"><p className="text-muted">{c.note}</p>{c.canViewMatches && <Btn variant="secondary" className="min-h-[44px]" onClick={() => go?.(`results:${c.id}`)}>View matches</Btn>}</div>
            </Card>))}</div>}
      </Page>
    </Shell>
  )
}

/* ---------- 10. Admin ---------- */
const queue = [
  { id: 'TB-4821', t: 'Navy backpack', c: 92, r: 'Low' as const, who: 'Mia R.', z: 'Library' },
  { id: 'TB-4790', t: 'iPhone 14', c: 88, r: 'Medium' as const, who: 'Dev P.', z: 'Student Union' },
  { id: 'TB-4766', t: 'Brown wallet', c: 61, r: 'High' as const, who: 'Unknown', z: 'Cafeteria' },
  { id: 'TB-4751', t: 'AirPods case', c: 79, r: 'Low' as const, who: 'Sam O.', z: 'Science Block' },
  { id: 'TB-4740', t: 'Car keys', c: 95, r: 'Low' as const, who: 'Lena K.', z: 'Bus Stop' },
]
const riskTone = { Low: 'success', Medium: 'warn', High: 'danger' } as const
function Kpi({ l, n, suffix, I, tone, delta }: { l: string; n: number; suffix?: string; I: any; tone: string; delta: string }) {
  const v = useCount(n, 1100)
  return <Card className="p-5"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted">{l}</p><span className={cx('flex h-10 w-10 items-center justify-center rounded-xl', tone)}><I size={20} aria-hidden /></span></div><p className="mt-2 font-head text-4xl font-bold text-ink">{v}{suffix}</p><p className="mt-1 text-sm text-muted">{delta}</p></Card>
}
export function AdminScreen({ d, drawer0 }: { d: boolean; drawer0?: boolean }) {
  const [sel, setSel] = useState<string | null>(drawer0 ? 'TB-4821' : null)
  const [done, setDone] = useState<Record<string, 'Approved' | 'Rejected'>>({})
  const row = queue.find((q) => q.id === sel)
  const bars = [4, 6, 12, 22, 30, 38, 34, 26, 40, 28, 16, 8]
  const side = [[LayoutDashboard, 'Overview', 0], [ListChecks, 'Review queue', 7], [FileText, 'All cases', 0], [Flame, 'Hotspots', 0], [BarChart3, 'Analytics', 0], [Users, 'Desk staff', 0], [Settings, 'Settings', 0]] as const
  const sidebar = (
    <aside className="flex w-[248px] shrink-0 flex-col border-r border-line bg-surface p-5">
      <Logo />
      <nav aria-label="Admin" className="mt-8 space-y-1">{side.map(([I, l, n], i) => <a key={l} href="#" onClick={(e) => e.preventDefault()} aria-current={i === 1 ? 'page' : undefined} className={cx('flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-medium', i === 1 ? 'bg-soft text-brand' : 'text-muted hover:text-ink')}><I size={20} aria-hidden />{l}{n > 0 && <span className="ml-auto rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-[#0F172A]">{n}</span>}</a>)}</nav>
      <div className="mt-auto flex items-center gap-3 rounded-xl border border-line p-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-soft font-semibold text-brand">JO</span><div className="text-sm"><p className="font-semibold text-ink">Jo Ortiz</p><p className="text-muted">Security desk</p></div></div>
    </aside>)
  const act = (id: string, v: 'Approved' | 'Rejected') => setDone({ ...done, [id]: v })
  const Actions = ({ id }: { id: string }) => done[id] ? <Badge tone={done[id] === 'Approved' ? 'success' : 'danger'}>{done[id]}</Badge> :
    <div className="flex gap-2"><Btn variant="secondary" className="min-h-[44px] px-3 text-sm" aria-label={`Approve ${id}`} onClick={() => act(id, 'Approved')} icon={<Check size={16} />}>Approve</Btn><Btn variant="ghost" className="min-h-[44px] px-3 text-sm text-dangerink hover:bg-danger/10" aria-label={`Reject ${id}`} onClick={() => act(id, 'Rejected')} icon={<X size={16} />}>Reject</Btn></div>
  const custody: [string, any, string, string][] = [['09:14', FileText, 'Intake Agent logged report', 'TB-4821'], ['09:41', Backpack, 'Item received by J. Ortiz', 'Shelf B3'], ['10:05', Sparkles, 'Matching Agent linked 92% match', 'MTH-218'], ['10:22', ShieldCheck, 'Owner verified, 4 of 4 answers', 'VRF-77'], ['10:23', Ticket, 'Pickup pass issued', 'PASS-TB4821']]
  return (
    <div className={cx('relative flex', d ? 'min-h-[1080px]' : 'flex-col')}>
      {d ? sidebar : <header className="flex items-center justify-between border-b border-line bg-surface px-5 py-3"><Logo /><span className="rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-[#0F172A]">7 to review</span></header>}
      <div className={cx('min-w-0 flex-1 bg-bg', d ? 'p-8' : 'p-5')}>
        <div className="flex items-center justify-between"><div><h1 className={cx('font-bold text-ink', d ? 'text-3xl' : 'text-2xl')}>Review queue</h1><p className="text-muted">Tuesday, 14 May. 7 claims need a decision.</p></div>{d && <Btn variant="secondary" icon={<Download size={18} />}>Export report</Btn>}</div>
        <div className={cx('mt-6 grid gap-4', d ? 'grid-cols-4' : 'grid-cols-2')}>
          <Kpi l="Open cases" n={142} I={Search} tone="bg-soft text-brand" delta="12 new today" />
          <Kpi l="Matches today" n={38} I={Sparkles} tone="bg-amber/25 text-warnink" delta="+9 vs yesterday" />
          <Kpi l="Recovery rate" n={87} suffix="%" I={Handshake} tone="bg-teal/15 text-tealink" delta="Up 4% this week" />
          <Kpi l="Flagged claims" n={3} I={Flag} tone="bg-danger/10 text-dangerink" delta="Needs a person" />
        </div>
        <div className={cx('mt-6 grid gap-6', d && 'grid-cols-[1fr_380px]')}>
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between p-5"><h2 className="font-head text-lg font-semibold text-ink">Claims to review</h2><Badge tone="info">7 open</Badge></div>
            {d ? (
              <table className="w-full text-left text-sm"><caption className="sr-only">Claims waiting for review</caption>
                <thead className="border-y border-line bg-bg text-muted"><tr>{['Case', 'Item', 'Confidence', 'Risk', 'Decision'].map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
                <tbody>{queue.map((q, i) => (
                  <tr key={q.id} onClick={() => setSel(q.id)} className="rise cursor-pointer border-b border-line last:border-0 hover:bg-soft/60" style={{ ['--d' as any]: `${i * 0.06}s` }}>
                    <td className="px-5 py-3 font-mono text-ink">{q.id}</td>
                    <td className="px-5 py-3"><p className="font-medium text-ink">{q.t}</p><p className="text-muted">{q.who}, {q.z}</p></td>
                    <td className="px-5 py-3"><span className="flex items-center gap-2"><span className="h-2 w-16 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-gradient-to-r from-indigo to-indigo2" style={{ width: q.c + '%' }} /></span><span className="font-mono font-semibold text-ink">{q.c}%</span></span></td>
                    <td className="px-5 py-3"><Badge tone={riskTone[q.r]}>{q.r} risk</Badge></td>
                    <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}><Actions id={q.id} /></td>
                  </tr>))}</tbody></table>
            ) : <ul className="divide-y divide-line border-t border-line">{queue.slice(0, 3).map((q) => <li key={q.id} className="space-y-3 p-4"><button onClick={() => setSel(q.id)} className="flex w-full cursor-pointer items-center justify-between text-left"><span><b className="block text-ink">{q.t}</b><span className="font-mono text-sm text-muted">{q.id} · {q.c}%</span></span><Badge tone={riskTone[q.r]}>{q.r} risk</Badge></button><Actions id={q.id} /></li>)}</ul>}
          </Card>
          <Card className="p-5"><h2 className="font-head text-lg font-semibold text-ink">Campus hotspots</h2><p className="mb-3 text-sm text-muted">Where items go missing this week</p><CampusMap heat height={d ? 200 : 150} /><p className="mt-3 flex items-center gap-2 text-sm text-ink"><Flame size={16} className="text-warn" aria-hidden />Cafeteria is busiest: 31% of reports.</p></Card>
        </div>
        <div className={cx('mt-6 grid gap-6', d && 'grid-cols-2')}>
          <Card className="p-5"><h2 className="font-head text-lg font-semibold text-ink">Lost items by time of day</h2><p className="text-sm text-muted">Peak at 12 to 2 pm</p>
            <div className="mt-4 flex h-40 items-end gap-2" role="img" aria-label="Bar chart: most items are lost between noon and 2 pm">{bars.map((b, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className={cx('grow w-full rounded-t-lg', i === 8 ? 'bg-amber' : 'bg-gradient-to-t from-indigo to-indigo2')} style={{ height: b * 3.4, ['--d' as any]: `${i * 0.05}s`, transformOrigin: 'bottom', animationName: 'rise' } as any} /><span className="text-[10px] text-muted">{(i + 7) % 12 || 12}{i + 7 < 12 ? 'a' : 'p'}</span></div>)}</div></Card>
          <Card className="p-5"><h2 className="flex items-center gap-2 font-head text-lg font-semibold text-ink"><ScrollText size={20} className="text-brand" aria-hidden />Chain of custody</h2><p className="text-sm text-muted">TB-4821, every hand it passed through</p>
            <ol className="mt-4 space-y-3">{custody.map(([t, I, e, ref]) => <li key={t} className="flex items-center gap-3"><span className="font-mono text-xs text-muted">{t}</span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-soft text-brand"><I size={16} aria-hidden /></span><span className="flex-1 text-sm text-ink">{e}</span><span className="font-mono text-xs text-muted">{ref}</span></li>)}</ol></Card>
        </div>
      </div>
      {row && (
        <div className="absolute inset-0 z-20 flex justify-end bg-[#0F172A]/40">
          <aside role="dialog" aria-label={`Case ${row.id}`} className={cx('drawer-in flex flex-col overflow-auto bg-surface shadow-2xl', d ? 'w-[480px]' : 'mt-24 w-full rounded-t-3xl')}>
            <div className="flex items-center justify-between border-b border-line p-5"><div><p className="font-mono text-sm text-muted">{row.id}</p><h2 className="font-head text-xl font-bold text-ink">{row.t}</h2></div><button aria-label="Close case" onClick={() => setSel(null)} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl hover:bg-soft"><X /></button></div>
            <div className="space-y-5 p-5">
              <div className="grid grid-cols-2 gap-3"><div><p className="mb-1 text-xs font-semibold text-muted">Owner’s report</p><ItemArt kind="backpack" className="h-28 rounded-xl" /></div><div><p className="mb-1 text-xs font-semibold text-muted">Found item</p><ItemArt kind="backpack" className="h-28 rounded-xl" /></div></div>
              <div className="flex items-center gap-4 rounded-2xl bg-bg p-4"><Ring value={row.c} size={72} /><div><p className="font-semibold text-ink">{row.c}% confidence</p><Badge tone={riskTone[row.r]}>{row.r} risk</Badge></div></div>
              <dl className="grid grid-cols-2 gap-3 text-sm">{[['Claimant', row.who], ['Found at', row.z], ['Verification', row.r === 'High' ? '1 of 4 correct' : '4 of 4 correct'], ['Handed in', 'Desk, 9:41 am']].map(([a, b]) => <div key={a} className="rounded-xl border border-line p-3"><dt className="text-muted">{a}</dt><dd className="font-semibold text-ink">{b}</dd></div>)}</dl>
              {row.r === 'High' ? <Alert tone="danger" title="Why this was flagged">Three “not sure” answers and a new account created 10 minutes ago.</Alert> : <Alert tone="success" title="Risk Agent: all clear">Answers match private details. No duplicate claims.</Alert>}
              <div className="flex gap-3"><Btn className="flex-1" onClick={() => { act(row.id, 'Approved'); setSel(null) }} icon={<Check size={18} />}>Approve pickup</Btn><Btn variant="secondary" className="flex-1" onClick={() => { act(row.id, 'Rejected'); setSel(null) }} icon={<X size={18} />}>Reject</Btn></div>
            </div>
          </aside>
        </div>)}
    </div>
  )
}

/* ---------- 11. Auth ---------- */
export function AuthScreen({ d, mode0 = 'login', state0 = 'idle', go }: { d: boolean; mode0?: 'login' | 'signup'; state0?: 'idle' | 'error' | 'success'; go?: Go }) {
  const [mode, setMode] = useState(mode0), [state, setState] = useState(state0)
  const { signIn, signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(state0 === 'error' ? 'mia@gmail.com' : state0 === 'success' ? 'mia@campus.edu' : ''), [pw, setPw] = useState(state0 === 'error' ? 'abc' : '')
  const [formError, setFormError] = useState('')
  const bad = state === 'error'
  const emailErr = bad && !/@.+\.(edu|ac\.[a-z]+)$/i.test(email) ? 'That doesn’t look like a school email. Try name@university.edu.' : undefined
  const pwErr = bad && pw.length < 8 ? 'Your password needs at least 8 characters.' : undefined
  const submit = async (e: any) => {
    e.preventDefault()
    setFormError('')
    const ok = /@.+\.(edu|ac\.[a-z]+)$/i.test(email) && pw.length >= 8 && (mode !== 'signup' || !!name.trim())
    if (!ok) return setState('error')
    try {
      if (mode === 'signup') await signUp(name, email, pw)
      else await signIn(email, pw)
      setState('success')
      go?.('account')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in. Try again.')
      setState('error')
    }
  }
  const form = (
    <div className="mx-auto w-full max-w-[420px]">
      <Logo /><h1 className={cx('mt-8 font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="mt-1.5 text-muted">{mode === 'login' ? 'Log in to see your cases.' : 'Use your school email so we can keep pickups safe.'}</p>
      {state === 'success' && <div className="mt-5"><Alert tone="success" title={mode === 'login' ? 'You’re in. Welcome back.' : 'Your local demo account is ready.'}>{mode === 'login' ? 'Opening your account…' : 'Your account is saved on this device for the mock demo.'}</Alert></div>}
      {formError && <div className="mt-5"><Alert tone="danger" title="Unable to continue">{formError}</Alert></div>}
      {bad && (emailErr || pwErr) && <div className="mt-5"><Alert tone="danger" title="Let’s fix two small things">Check the highlighted fields below.</Alert></div>}
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {mode === 'signup' && <Field label="Full name" icon={<User size={20} />} placeholder="Your name" autoComplete="name" value={name} onChange={(e: any) => setName(e.target.value)} />}
        <Field label="School email" icon={<Mail size={20} />} type="email" placeholder="name@university.edu" value={email} onChange={(e: any) => setEmail(e.target.value)} error={emailErr} success={state === 'success' ? 'Looks good' : undefined} hint="We only use this to verify you’re part of campus." />
        <Field label="Password" icon={<Lock size={20} />} type="password" placeholder="At least 8 characters" value={pw} onChange={(e: any) => setPw(e.target.value)} error={pwErr} hint="Use 8 or more characters." />
        <Btn type="submit" full state={state === 'success' ? 'loading' : 'default'} icon={<LogIn size={20} />}>{mode === 'login' ? 'Log in' : 'Create account'}</Btn>
      </form>
      <p className="mt-5 text-center text-muted">{mode === 'login' ? 'New here?' : 'Already have an account?'} <button className="min-h-[44px] cursor-pointer font-semibold text-brand underline" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setState('idle'); setFormError('') }}>{mode === 'login' ? 'Create an account' : 'Log in'}</button></p>
    </div>)
  return d ? (
    <div className="grid min-h-[820px] grid-cols-2">
      <div className="grad relative flex flex-col justify-end overflow-hidden p-14 text-white"><div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white/20 blur-3xl" aria-hidden /><div className="relative"><Illo kind="magnifier" size={200} /><p className="mt-6 max-w-sm font-head text-4xl font-bold leading-tight">Lost it? We’ll find the trail.</p><p className="mt-3 max-w-sm text-white/90">Six AI helpers, one safe pickup.</p></div></div>
      <div className="flex items-center bg-bg p-14">{form}</div>
    </div>
  ) : <div className="p-6 pt-10">{form}</div>
}

/* ---------- System states ---------- */
export function StateScreen({ d, kind, go }: { d: boolean; kind: 'offline' | 'error' | 'success'; go?: Go }) {
  const c = {
    offline: { illo: 'wifi' as const, t: 'You’re offline', s: 'No worries. Your draft is saved on this device and will send when you’re back online.', a: 'Try again', b: 'View saved draft' },
    error: { illo: 'alert' as const, t: 'Something went wrong on our side', s: 'It’s not you. Nothing was lost. Give it a moment and try again.', a: 'Try again', b: 'Contact the desk' },
    success: { illo: 'handshake' as const, t: 'Recovered. Welcome back, backpack.', s: 'Your case TB-4821-QX is closed. Thank you for trusting us, and the kind finder who handed it in.', a: 'Done', b: 'Say thanks to the finder' },
  }[kind]
  return (
    <Shell d={d} go={go}>
      <Page d={d} w={560}>
        {kind === 'offline' && <div className="mb-6"><Alert tone="warn" title="No internet connection" toast>We’ll keep trying in the background.</Alert></div>}
        <div className="mt-6"><EmptyCard illo={c.illo} title={c.t} text={c.s} action={<Btn icon={kind === 'success' ? <PartyPopper size={20} /> : undefined} onClick={() => go?.('home')}>{c.a}</Btn>} secondary={<Btn variant="secondary">{c.b}</Btn>} /></div>
      </Page>
    </Shell>
  )
}

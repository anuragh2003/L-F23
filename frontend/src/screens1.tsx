import { useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Bell, Camera, Clock, FileText, Handshake, Home, ImagePlus, ListChecks, MapPin, MessageCircleQuestion, Mic, PlusCircle,
  QrCode, Search, ShieldCheck, Sparkles, User, Backpack, Briefcase, Smartphone, Wallet, KeyRound, Shirt, Headphones, Lock, Pencil, Navigation, Palette, Tag, X, Plus, ChevronDown, Wand2, Package, Building2, Radio, Check,
} from 'lucide-react'
import { Badge, Blobs, Btn, Card, CampusMap, Chip, EmptyCard, Field, ItemArt, Logo, Ring, Skel, Stepper, cx, useCount, zones, type Go, type Kind } from './ui'
import { useAuth } from './app/AuthProvider'
import { createLocalReport, getLocalReport, latestLocalReport, localMatches } from './app/mockStore'

/* ---------- Shell: mobile bottom nav / desktop top nav ---------- */
const navItems = [['home', 'Home', Home], ['lost', 'Report', PlusCircle], ['cases', 'My cases', ListChecks], ['auth', 'Account', User]] as const
export function Shell({ d, tab, children, go }: { d: boolean; tab?: string; children: ReactNode; go?: Go }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <header className={cx('z-10 flex items-center justify-between border-b border-line bg-surface/80 backdrop-blur', d ? 'px-10 py-4' : 'px-5 py-3')}>
        <button onClick={() => go?.('home')} aria-label="TraceBack home" className="cursor-pointer"><Logo /></button>
        {d && (
          <nav aria-label="Main" className="flex gap-2">
            {navItems.map(([k, l, I]) => (
              <button key={k} onClick={() => go?.(k)} aria-current={tab === k ? 'page' : undefined} className={cx('flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-4 font-medium', tab === k ? 'bg-soft text-brand' : 'text-muted hover:text-ink')}><I size={20} aria-hidden />{l}</button>
            ))}
          </nav>
        )}
        <button aria-label="Notifications, 2 new" className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-ink hover:bg-soft"><Bell size={24} /><span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-amber ring-2 ring-surface" /></button>
      </header>
      <main id="main-content" className="flex-1">{children}</main>
      {!d && (
        <nav aria-label="Main" className="sticky bottom-0 grid grid-cols-4 border-t border-line bg-surface/90 px-2 pb-3 pt-1.5 backdrop-blur">
          {navItems.map(([k, l, I]) => (
            <button key={k} onClick={() => go?.(k)} aria-current={tab === k ? 'page' : undefined} className={cx('flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium', tab === k ? 'text-brand' : 'text-muted')}>
              <span className={cx('flex h-8 w-14 items-center justify-center rounded-full transition', tab === k && 'bg-soft')}><I size={24} aria-hidden /></span>{l}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
export const Page = ({ d, children, w = 1120 }: { d: boolean; children: ReactNode; w?: number }) =>
  <div className={cx('mx-auto w-full', d ? 'px-10 py-12' : 'px-5 py-6')} style={d ? { maxWidth: w + 80 } : undefined}>{children}</div>

/* ---------- 1. Landing ---------- */
function Stat({ n, suffix, label, icon }: { n: number; suffix?: string; label: string; icon: ReactNode }) {
  const v = useCount(n, 1200)
  return <div className="flex items-center gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-soft text-brand">{icon}</span><div><p className="font-head text-3xl font-bold text-ink">{v.toLocaleString()}{suffix}</p><p className="text-sm text-muted">{label}</p></div></div>
}
const how = [[FileText, 'Tell us', 'Describe it with a photo, your voice or a few words.'], [Sparkles, 'We search', 'Our AI team compares every found item.'], [ShieldCheck, 'Prove it’s yours', 'Answer a few private questions.'], [QrCode, 'Pick it up', 'Show your QR pass at the desk.']] as const
export function HomeScreen({ d, go, dark }: { d: boolean; go?: Go; dark?: boolean }) {
  const [id, setId] = useState('')
  return (
    <Shell d={d} tab="home" go={go}>
      <section className="topo relative overflow-hidden">
        <Blobs />
        <Page d={d}>
          <div className={cx('relative text-center', d ? 'pb-6 pt-8' : 'pt-2')}>
            <span className="rise glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-brand" style={{ ['--d' as any]: '0s' }}><Sparkles size={16} aria-hidden />6 AI helpers on every case</span>
            <h1 className={cx('mt-5 font-extrabold leading-[1.05] text-ink', d ? 'text-[68px]' : 'text-[40px]')}>
              <span className="rise block" style={{ ['--d' as any]: '.08s' }}>Lost it?</span>
              <span className="rise grad-text block" style={{ ['--d' as any]: '.16s' }}>We’ll find the trail.</span>
            </h1>
            <p className={cx('rise mx-auto mt-4 max-w-xl text-muted', d ? 'text-xl' : 'text-base')} style={{ ['--d' as any]: '.24s' }}>Don’t worry, we’re on the case. Tell us what happened and we’ll do the searching, safely.</p>
            {d && (
              <div className="glass bob absolute -left-2 top-24 hidden items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-card xl:flex"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal text-white"><Search size={20} aria-hidden /></span><span className="text-sm"><b className="block text-ink">Matching Agent</b><span className="text-muted">3 possible matches found</span></span></div>
            )}
            {d && (
              <div className="glass bob absolute -right-2 top-40 hidden items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-card xl:flex" style={{ animationDelay: '-2s' }}><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber text-ink"><QrCode size={20} aria-hidden /></span><span className="text-sm"><b className="block text-ink">Pickup pass ready</b><span className="text-muted">Library desk, 9am to 5pm</span></span></div>
            )}
          </div>
          <div className={cx('relative mt-8 grid gap-4', d ? 'mx-auto max-w-4xl grid-cols-2 gap-6' : 'grid-cols-1')}>
            <button onClick={() => go?.('lost')} className="rise group relative cursor-pointer overflow-hidden rounded-[24px] bg-indigo p-6 text-left text-white shadow-[0_20px_40px_-16px_rgba(55,48,163,.7)] transition duration-300 hover:-translate-y-1" style={{ ['--d' as any]: '.35s' }}>
              <span className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-indigo2/60 blur-2xl" aria-hidden />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Search size={28} aria-hidden /></span>
              <span className="relative mt-5 block font-head text-2xl font-bold">I lost something</span>
              <span className="relative mt-1 block text-white/85">Report it in about 2 minutes.</span>
              <ArrowRight className="absolute bottom-6 right-6 transition group-hover:translate-x-1" aria-hidden />
            </button>
            <button onClick={() => go?.('found')} className="rise group relative cursor-pointer overflow-hidden rounded-[24px] bg-amber p-6 text-left text-[#0F172A] shadow-[0_20px_40px_-16px_rgba(245,158,11,.8)] transition duration-300 hover:-translate-y-1" style={{ ['--d' as any]: '.43s' }}>
              <span className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/40 blur-2xl" aria-hidden />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A]/10"><Package size={28} aria-hidden /></span>
              <span className="relative mt-5 block font-head text-2xl font-bold">I found something</span>
              <span className="relative mt-1 block">Hand it in quickly and kindly.</span>
              <ArrowRight className="absolute bottom-6 right-6 transition group-hover:translate-x-1" aria-hidden />
            </button>
          </div>
        </Page>
      </section>

      <Page d={d} w={1000}>
        <h2 className={cx('text-center font-bold text-ink', d ? 'text-4xl' : 'text-2xl')}>How it works</h2>
        <p className="mt-2 text-center text-muted">Four calm steps from “oh no” to “got it”.</p>
        <ol className={cx('relative mt-10 grid gap-8', d ? 'grid-cols-4' : 'grid-cols-1')}>
          <svg aria-hidden className="absolute" style={d ? { left: '12%', top: 28, width: '76%', height: 4 } : { left: 27, top: 30, width: 4, height: 'calc(100% - 60px)' }} preserveAspectRatio="none">
            {d ? <line x1="0" y1="2" x2="100%" y2="2" className="draw" style={{ ['--len' as any]: 1000 }} stroke="#6366F1" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
              : <line x1="2" y1="0" x2="2" y2="100%" stroke="#6366F1" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />}
          </svg>
          {how.map(([I, t, s], i) => (
            <li key={t} className={cx('relative flex gap-4', d ? 'flex-col items-center text-center' : 'items-start')}>
              <span className="grad relative z-[1] flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"><I size={24} aria-hidden /><span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber text-xs font-bold text-[#0F172A]">{i + 1}</span></span>
              <div><h3 className="font-head text-lg font-semibold text-ink">{t}</h3><p className="mt-1 text-muted">{s}</p></div>
            </li>
          ))}
        </ol>
      </Page>

      <Page d={d} w={1000}>
        <Card className={cx('grid gap-6 p-6', d ? 'grid-cols-3 p-8' : 'grid-cols-1')}>
          <Stat n={2481} label="items back with owners" icon={<Handshake size={24} />} />
          <Stat n={11} suffix=" min" label="average time to first match" icon={<Clock size={24} />} />
          <Stat n={96} suffix="%" label="owners verified safely" icon={<ShieldCheck size={24} />} />
        </Card>
      </Page>

      <Page d={d} w={760}>
        <Card className="relative overflow-hidden p-6 text-center">
          <h2 className="text-2xl font-bold text-ink">Track your case</h2>
          <p className="mt-1 text-muted">Already reported? Pop in your case ID.</p>
          <form className={cx('mt-5 flex gap-3 text-left', d ? 'items-start' : 'flex-col')} onSubmit={(e) => { e.preventDefault(); go?.('cases') }}>
            <Field className="flex-1" label="Case ID" icon={<Search size={20} />} placeholder="TB-4821-QX" hint="You’ll find it in your confirmation email." value={id} onChange={(e: any) => setId(e.target.value)} />
            <Btn variant="secondary" type="submit" className={d ? 'mt-[30px]' : ''}>Track</Btn>
          </form>
        </Card>
      </Page>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">TraceBack. Lost it? We’ll find the trail.</footer>
    </Shell>
  )
}

/* ---------- 2/3. Report flow (Lost + Found) ---------- */
const cats: [string, any][] = [['Bags', Backpack], ['Phones', Smartphone], ['Wallets & cards', Wallet], ['Keys', KeyRound], ['Clothing', Shirt], ['Electronics', Headphones], ['Other', Briefcase]]
export function VoiceBtn({ on, onClick }: { on?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={on ? 'Stop voice input' : 'Describe with your voice'} className={cx('flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 font-medium transition', on ? 'border-danger bg-danger/10 text-dangerink' : 'border-line bg-surface text-brand hover:border-indigo2')}>
      {on ? <span className="flex h-5 items-center gap-0.5" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} className="wave block w-1 rounded-full bg-danger" style={{ height: 20, animationDelay: `${i * 0.12}s` }} />)}</span> : <Mic size={22} aria-hidden />}
      {on ? 'Listening… tap to stop' : 'Say it instead'}
    </button>
  )
}
export function Dropzone({ d, drag }: { d: boolean; drag?: boolean }) {
  return (
    <div className={cx('rounded-2xl border-2 border-dashed p-5 text-center transition', drag ? 'border-indigo2 bg-soft' : 'border-line bg-surface')}>
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand"><ImagePlus size={24} aria-hidden /></span>
      <p className="mt-3 font-semibold text-ink">{d ? 'Drag a photo here' : 'Add a photo'}</p>
      <p className="text-sm text-muted">A clear photo helps us match faster. Faces and card numbers are blurred for you.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3"><Btn variant="secondary" icon={<Camera size={20} />}>Take photo</Btn><Btn variant="ghost">Browse files</Btn></div>
    </div>
  )
}

const stepsLost = ['Describe it', 'Where and when', 'Extra details', 'Review and submit']
export function ReportFlow({ d, kind = 'lost', step0 = 0, go, holdAt }: { d: boolean; kind?: 'lost' | 'found'; step0?: number; go?: Go; holdAt?: string }) {
  const lost = kind === 'lost'
  const { user } = useAuth()
  const [step, setStep] = useState(step0)
  const [text, setText] = useState(lost ? 'Navy blue backpack with a yellow keyring' : 'Navy backpack, found under a table')
  const [cat, setCat] = useState('Bags')
  const [voice, setVoice] = useState(false)
  const [zone, setZone] = useState('Library')
  const [unsure, setUnsure] = useState(false)
  const [when, setWhen] = useState('Today, morning')
  const [tags, setTags] = useState(['navy blue', 'zip pockets', 'yellow keyring', 'laptop sleeve'])
  const [colour, setColour] = useState('Navy')
  const [hold, setHold] = useState(holdAt ?? 'With me')
  const [reportError, setReportError] = useState('')
  const [dragging] = useState(false)
  const title = [lost ? 'What did you lose?' : 'What did you find?', lost ? 'Where and when did it go missing?' : 'Where and when did you find it?', lost ? 'A few extra details' : 'A few details, and where it is now', 'Check and send'][step]
  const sub = [lost ? 'Words, a photo or your voice, whatever is easiest.' : 'A quick photo and a few words is plenty.', 'A best guess is fine.', 'Tiny details help us tell similar items apart.', 'Nearly there. Take a quick look.'][step]
  const next = () => {
    if (step < 3) {
      setStep(step + 1)
      return
    }
    if (text.trim().length < 3) {
      setReportError('Add a few words describing the item before submitting.')
      setStep(0)
      return
    }
    createLocalReport({
      kind,
      description: text,
      category: cat,
      zone: unsure ? 'Campus-wide' : zone,
      when,
      ownerEmail: user?.email ?? 'guest',
    })
    go?.(lost ? 'working' : 'cases')
  }
  const swatches = [['Navy', '#1E3A8A'], ['Black', '#0F172A'], ['Grey', '#94A3B8'], ['Red', '#DC2626'], ['Green', '#16A34A'], ['Yellow', '#F59E0B'], ['White', '#F8FAFC']]
  return (
    <Shell d={d} tab="lost" go={go}>
      <Page d={d} w={760}>
        <button onClick={() => (step ? setStep(step - 1) : go?.('home'))} className="mb-4 flex min-h-[44px] cursor-pointer items-center gap-2 font-medium text-brand"><ArrowLeft size={20} aria-hidden />Back</button>
        <Stepper steps={stepsLost} current={step} d={d} />
        <div key={step} className="rise mt-8" style={{ ['--d' as any]: '0s' }}>
          <h1 className={cx('font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>{title}</h1>
          <p className="mt-1.5 text-muted">{sub}</p>
          <div className="mt-6 space-y-6">
            {step === 0 && <>
              <Field area label={lost ? 'Describe your item' : 'Describe what you found'} value={text} onChange={(e: any) => { setText(e.target.value); setReportError('') }} error={reportError} hint="Brand, colour, size, anything you remember." />
              <div className="flex items-center gap-3"><VoiceBtn on={voice} onClick={() => setVoice(!voice)} />{voice && <span className="text-sm text-muted" aria-live="polite">“Navy backpack, yellow keyring…”</span>}</div>
              <Dropzone d={d} drag={dragging} />
              <fieldset><legend className="mb-2 text-sm font-medium text-ink">Category</legend><div className="flex flex-wrap gap-2">{cats.map(([c, I]) => <Chip key={c} active={cat === c} icon={<I size={16} aria-hidden />} onClick={() => setCat(c)}>{c}</Chip>)}</div></fieldset>
            </>}
            {step === 1 && <>
              <div className={cx(unsure && 'pointer-events-none opacity-40')} aria-disabled={unsure}>
                <p className="mb-2 text-sm font-medium text-ink">Tap a campus zone</p>
                <CampusMap selected={zone} onPick={setZone} height={d ? 260 : 190} />
                <div className="mt-3 flex flex-wrap gap-2">{zones.map((z) => <Chip key={z.id} active={zone === z.id} onClick={() => setZone(z.id)}>{z.id}</Chip>)}</div>
              </div>
              <fieldset className={cx(unsure && 'opacity-40')}><legend className="mb-2 text-sm font-medium text-ink">When?</legend>
                <div className="flex flex-wrap gap-2">{['Just now', 'Today, morning', 'Today, afternoon', 'Yesterday'].map((w) => <Chip key={w} active={when === w} icon={<Clock size={16} />} onClick={() => setWhen(w)}>{w}</Chip>)}</div>
                <Field className="mt-3 max-w-[200px]" label="Or pick a time" type="time" defaultValue="10:30" />
              </fieldset>
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-4 font-medium text-ink">
                <input type="checkbox" className="h-5 w-5 accent-[#3730A3]" checked={unsure} onChange={(e) => setUnsure(e.target.checked)} />I’m not sure where or when
              </label>
              {unsure && <p className="-mt-3 text-sm text-muted" aria-live="polite">That’s okay. We’ll search the whole campus.</p>}
            </>}
            {step === 2 && <>
              {!lost && (
                <fieldset><legend className="mb-2 text-sm font-medium text-ink">Where is the item now?</legend>
                  <div className={cx('grid gap-3', d && 'grid-cols-3')}>
                    {[['With me', 'I’ll keep it safe until pickup', User], ['Handed to security desk', 'Already dropped off', Building2], ['Left at location', 'I put it somewhere visible', MapPin]].map(([l, s, I]: any) => (
                      <button key={l} type="button" role="radio" aria-checked={hold === l} onClick={() => setHold(l)} className={cx('flex min-h-[72px] cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-left transition', hold === l ? 'border-indigo2 bg-soft' : 'border-line bg-surface')}>
                        <I size={22} className="mt-0.5 text-brand" aria-hidden /><span><b className="block text-ink">{l}</b><span className="text-sm text-muted">{s}</span></span>
                      </button>))}
                  </div>
                </fieldset>)}
              <fieldset><legend className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><Palette size={16} aria-hidden />Main colour</legend>
                <div className="flex flex-wrap gap-2">{swatches.map(([n, c]) => <button key={n} onClick={() => setColour(n)} aria-label={n} aria-pressed={colour === n} className={cx('flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2', colour === n ? 'border-indigo2 ring-2 ring-indigo2/30' : 'border-line')} style={{ background: c }}>{colour === n && <Check size={18} className={n === 'White' || n === 'Yellow' ? 'text-[#0F172A]' : 'text-white'} aria-hidden />}</button>)}</div></fieldset>
              <Field label="Brand (optional)" icon={<Tag size={20} />} placeholder="e.g. Fjällräven" />
              <Field area label="Unique marks" placeholder="Scratches, stickers, initials…" defaultValue="Small ink stain near the zip" hint={lost ? 'Keep one detail to yourself. We’ll ask about it later.' : 'Don’t include anything private. We’ll use it to verify the owner.'} />
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><Wand2 size={16} className="text-brand" aria-hidden />Suggested by our AI. Edit freely.</p>
                <div className="flex flex-wrap gap-2">{tags.map((t) => <Chip key={t} active onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Chip>)}<Chip icon={<Plus size={16} />} onClick={() => setTags([...tags, 'new tag'])}>Add tag</Chip></div>
              </div>
            </>}
            {step === 3 && <>
              <Card className="divide-y divide-line">
                {[[Pencil, lost ? 'Item' : 'Item', `${text}`, 0], [MapPin, 'Where', unsure ? 'Not sure' : zone, 1], [Clock, 'When', unsure ? 'Not sure' : when, 1], [Tag, 'Details', `${colour}, ${tags.slice(0, 2).join(', ')}`, 2], ...(lost ? [] : [[Package, 'Item is', hold, 2]])].map(([I, l, v, s]: any) => (
                  <div key={l} className="flex items-start gap-3 p-4"><I size={20} className="mt-0.5 text-brand" aria-hidden /><div className="min-w-0 flex-1"><p className="text-sm text-muted">{l}</p><p className="font-medium text-ink">{v}</p></div><button onClick={() => setStep(s)} className="min-h-[44px] min-w-[44px] cursor-pointer text-sm font-semibold text-brand">Edit</button></div>))}
              </Card>
              <div className="flex gap-3 rounded-2xl border border-teal/40 bg-teal/10 p-4"><ShieldCheck size={24} className="shrink-0 text-tealink" aria-hidden /><p className="text-sm text-ink"><b>Sensitive info is auto-blurred.</b> Faces, names and card numbers in your photo are hidden before anyone else sees it.</p></div>
            </>}
          </div>
        </div>
        <div className={cx('mt-8 flex gap-3', !d && 'sticky bottom-3')}>
          <Btn full={!d} className={d ? 'ml-auto min-w-[240px]' : ''} onClick={next} icon={step === 3 ? <Sparkles size={20} /> : undefined}>{step === 3 ? (lost ? 'Start the search' : 'Hand it in') : 'Continue'}</Btn>
        </div>
      </Page>
    </Shell>
  )
}

/* ---------- 4. AI Working ---------- */
export const agents = [
  { n: 'Intake Agent', I: FileText, role: 'Reads your report', r: 'Read your report and blurred private details.' },
  { n: 'Matching Agent', I: Search, role: 'Compares found items', r: '3 possible matches found.' },
  { n: 'Interrogator Agent', I: MessageCircleQuestion, role: 'Prepares private questions', r: '4 private questions ready for you.' },
  { n: 'Risk Agent', I: ShieldCheck, role: 'Checks for red flags', r: 'No red flags. All looks genuine.' },
  { n: 'Notifier Agent', I: Bell, role: 'Keeps you posted', r: 'We’ll text you the moment it’s confirmed.' },
  { n: 'Handoff Agent', I: Handshake, role: 'Plans a safe pickup', r: 'Library Security Desk reserved.' },
]
export function AgentItem({ a, status, last }: { a: (typeof agents)[number]; status: 'waiting' | 'working' | 'done'; last?: boolean }) {
  const I = a.I
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0" aria-label={`${a.n}: ${status}`}>
      {!last && <span aria-hidden className={cx('absolute left-6 top-14 h-[calc(100%-44px)] w-0 border-l-2 border-dotted', status === 'done' ? 'border-teal' : 'border-line')} />}
      <span className={cx('relative z-[1] flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition-all duration-500', status === 'done' && 'border-teal bg-teal/10 text-tealink', status === 'working' && 'glow border-indigo2 bg-soft text-brand', status === 'waiting' && 'border-line bg-surface text-muted')}>
        <I size={22} aria-hidden />
        {status === 'done' && <span className="pop absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-teal text-white ring-2 ring-surface"><Check size={14} strokeWidth={3} aria-hidden /></span>}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-center gap-2"><h3 className={cx('font-head text-base font-semibold', status === 'waiting' ? 'text-muted' : 'text-ink')}>{a.n}</h3>
          <Badge tone={status === 'done' ? 'success' : status === 'working' ? 'info' : 'neutral'} icon={status === 'working' ? <Radio size={14} /> : status === 'waiting' ? <Clock size={14} /> : undefined}>{status === 'done' ? 'Done' : status === 'working' ? 'Working' : 'Waiting'}</Badge></div>
        <p className={cx('mt-1 text-sm', status === 'done' ? 'text-ink' : 'text-muted')}>{status === 'done' ? a.r : status === 'working' ? 'Working on it…' : a.role}</p>
      </div>
    </li>
  )
}
export function AIWorking({ d, at0 = 0, live, go }: { d: boolean; at0?: number; live?: boolean; go?: Go }) {
  const [at, setAt] = useState(at0)
  useEffect(() => { if (!live || at >= 6) return; const t = setTimeout(() => setAt(at + 1), 1300); return () => clearTimeout(t) }, [at, live])
  const report = getLocalReport(useParams().id) ?? latestLocalReport('lost')
  const matchCount = report ? localMatches(report.id).length : 3
  const done = at >= 6
  const visibleAgents = report
    ? agents.map((agent, index) => index === 1
      ? { ...agent, r: `${matchCount} possible match${matchCount === 1 ? '' : 'es'} found.` }
      : agent)
    : agents
  const list = (
    <ol aria-live="polite">{visibleAgents.map((a, i) => <AgentItem key={a.n} a={a} last={i === 5} status={i < at ? 'done' : i === at ? 'working' : 'waiting'} />)}</ol>
  )
  return (
    <Shell d={d} tab="lost" go={go}>
      <div className="topo relative overflow-hidden"><Blobs />
        <Page d={d} w={960}>
          <div className={cx('relative grid gap-8', d && 'grid-cols-[1.2fr_1fr] items-start')}>
            <div>
              <Badge tone="info" icon={<Sparkles size={14} />}>Case {report?.id ?? 'TB-4821-QX'}</Badge>
              <h1 className={cx('mt-3 font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>{done ? matchCount ? 'We found possible matches.' : 'Search complete.' : 'Don’t worry, we’re on the case.'}</h1>
              <p className="mt-2 text-muted">{done ? `${matchCount} possible match${matchCount === 1 ? '' : 'es'} are ready for you.` : 'Six little helpers are working through your report. This usually takes under a minute.'}</p>
              <Card className="mt-6 p-5">{list}</Card>
              <Btn full={!d} className="mt-6" disabled={!done} onClick={() => go?.('results')} icon={<ArrowRight size={20} />}>See my matches</Btn>
            </div>
            {d && (
              <div className="glass sticky top-8 rounded-3xl p-8 text-center shadow-card">
                <div className="relative mx-auto flex h-44 w-44 items-center justify-center"><span className="glow absolute inset-0 rounded-full bg-indigo2/20" /><span className="absolute inset-4 rounded-full bg-gradient-to-br from-indigo2/30 to-amber/30 blur-xl" /><Search size={72} className="relative text-brand" strokeWidth={1.5} aria-hidden /></div>
                <p className="mt-4 font-head text-2xl font-bold text-ink">{Math.min(at, 6)} of 6 helpers done</p>
                <p className="mt-1 text-muted">Comparing your report with 214 found items.</p>
                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-surface p-3 text-left"><ItemArt className="h-14 w-14 rounded-xl" kind="backpack" /><div><p className="font-semibold text-ink">{report?.title ?? 'Navy backpack'}</p><p className="text-sm text-muted">{report ? report.zone : 'Library, today around 2 pm'}</p></div></div>
              </div>
            )}
          </div>
        </Page>
      </div>
    </Shell>
  )
}

/* ---------- 5. Match results ---------- */
export const matches = [
  { id: 1, t: 'Navy backpack', cat: 'Bags', score: 92, time: 'Today, 2:10 pm', zone: 'Library, Level 2', kind: 'backpack' as Kind, new: true },
  { id: 2, t: 'Black backpack', cat: 'Bags', score: 74, time: 'Today, 11:40 am', zone: 'Student Union', kind: 'backpack' as Kind, tint: '#1E293B' },
  { id: 3, t: 'Grey gym bag', cat: 'Bags', score: 51, time: 'Yesterday, 6:05 pm', zone: 'Sports Hall', kind: 'backpack' as Kind, tint: '#64748B' },
]
export function MatchCard({ m, d, i = 0, onClick }: { m: (typeof matches)[number]; d: boolean; i?: number; onClick?: () => void }) {
  const tone = m.score >= 80 ? 'success' : m.score >= 60 ? 'warn' : 'neutral'
  return (
    <button onClick={onClick} className={cx('rise group w-full cursor-pointer rounded-2xl border border-line bg-surface p-4 text-left shadow-card transition duration-300 hover:-translate-y-1 hover:border-indigo2', d ? 'flex flex-col gap-4' : 'flex items-center gap-4')} style={{ ['--d' as any]: `${i * 0.1}s` }}>
      <ItemArt blur kind={m.kind} tint={(m as any).tint} className={cx('shrink-0 rounded-xl', d ? 'h-44 w-full' : 'h-24 w-24')} label={`Blurred photo of a found ${m.t.toLowerCase()}. Details are hidden until you verify.`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2"><div><h3 className="font-head text-base font-semibold text-ink">{m.t}</h3><p className="text-sm text-muted">{m.cat}</p></div><Ring value={m.score} size={d ? 72 : 56} /></div>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Clock size={14} aria-hidden />{m.time}</p>
        <p className="flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} aria-hidden />{m.zone}</p>
        <div className="mt-2"><Badge tone={tone}>{m.score >= 80 ? 'Strong match' : m.score >= 60 ? 'Possible match' : 'Weak match'}</Badge></div>
      </div>
    </button>
  )
}
function artKind(category: string): Kind {
  if (category === 'Phones') return 'phone'
  if (category === 'Wallets & cards') return 'wallet'
  if (category === 'Keys') return 'keys'
  if (category === 'Electronics') return 'headphones'
  return 'backpack'
}
export function ResultsScreen({ d, state0 = 'list', go }: { d: boolean; state0?: 'list' | 'loading' | 'none'; go?: Go }) {
  const [f, setF] = useState('All'), [sort, setSort] = useState('Best match')
  const report = getLocalReport(useParams().id) ?? latestLocalReport('lost')
  const savedMatches = report ? localMatches(report.id) : []
  const localCards = savedMatches.map((match, index) => ({
    id: index + 1,
    t: match.report.title,
    cat: match.report.category,
    score: match.score,
    time: `Today, ${new Date(match.report.occurredAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
    zone: match.report.zone,
    kind: artKind(match.report.category),
    new: true,
  }))
  const source = report ? localCards : matches
  let list = source.filter((m) => f === 'All' || (f === 'Strong' ? m.score >= 80 : f === 'Today' ? m.time.startsWith('Today') : m.cat === f))
  if (sort === 'Newest') list = [...list].sort((a, b) => b.id - a.id)
  const state = report && state0 === 'list' ? (localCards.length ? 'list' : 'none') : state0
  const resultTitle = report ? `${localCards.length} possible match${localCards.length === 1 ? '' : 'es'}` : '3 possible matches'
  return (
    <Shell d={d} tab="lost" go={go}>
      <Page d={d}>
        <div className={cx('flex gap-3', d ? 'items-end justify-between' : 'flex-col')}>
          <div><h1 className={cx('font-bold text-ink', d ? 'text-4xl' : 'text-[28px]')}>{state === 'list' ? resultTitle : state === 'loading' ? 'Looking through found items…' : 'No match yet'}</h1>
            <p className="mt-1 text-muted">{state === 'list' ? 'Ranked by how well they fit your report.' : state === 'loading' ? 'Our Matching Agent is comparing photos and details.' : 'Nothing has been handed in that fits. It’s early days.'}</p></div>
          {state === 'list' && <label className="flex items-center gap-2 text-sm font-medium text-ink">Sort by<span className="relative"><select value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-[44px] cursor-pointer appearance-none rounded-xl border border-line bg-surface py-2 pl-4 pr-10 text-ink">{['Best match', 'Newest', 'Closest'].map((o) => <option key={o}>{o}</option>)}</select><ChevronDown size={18} className="pointer-events-none absolute right-3 top-3.5 text-muted" aria-hidden /></span></label>}
        </div>
        {state === 'list' && <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filters">{['All', 'Strong', 'Today', 'Bags'].map((c) => <Chip key={c} active={f === c} onClick={() => setF(c)}>{c === 'Strong' ? 'Strong match (80+)' : c}</Chip>)}</div>}
        <div className={cx('mt-6 grid gap-4', d && 'grid-cols-3 gap-6')} aria-busy={state === 'loading'}>
          {state === 'list' && list.map((m, i) => <MatchCard key={m.id + sort + f} m={m} d={d} i={i} onClick={() => go?.(`detail:${report?.id ?? 'TB-4821-QX'}`)} />)}
          {state === 'loading' && [0, 1, 2].map((i) => (
            <div key={i} className={cx('rounded-2xl border border-line bg-surface p-4', d ? 'space-y-4' : 'flex gap-4')} aria-hidden>
              <Skel className={d ? 'h-44 w-full rounded-xl' : 'h-24 w-24 shrink-0 rounded-xl'} />
              <div className="flex-1 space-y-3"><div className="flex justify-between"><Skel className="h-5 w-32" /><Skel className="h-12 w-12 rounded-full" /></div><Skel className="h-4 w-24" /><Skel className="h-4 w-40" /></div>
            </div>))}
        </div>
        {state === 'list' && list.length === 0 && <div className="mt-6"><EmptyCard illo="backpack" title="Nothing fits those filters" text="Try clearing a filter to see all your matches." action={<Btn variant="secondary" onClick={() => setF('All')}>Clear filters</Btn>} /></div>}
        {state === 'none' && <div className="mt-6 mx-auto max-w-xl"><EmptyCard illo="magnifier" title="No match yet. That’s normal." text="Most items show up within a day. We’ll keep looking and message you the second something turns up." action={<Btn icon={<Bell size={20} />}>Keep me posted</Btn>} secondary={<Btn variant="ghost" icon={<Pencil size={18} />}>Edit my report</Btn>} /></div>}
        {state === 'list' && <p className="mt-6 flex items-center gap-2 text-sm text-muted"><Lock size={16} aria-hidden />Photos stay blurred until you prove it’s yours.</p>}
      </Page>
    </Shell>
  )
}

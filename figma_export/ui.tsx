import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type CSSProperties } from 'react'
import {
  AlertCircle, AlertTriangle, Check, CheckCircle2, Circle, Info, Loader2, Lock, Search, X, Film, Eye, Accessibility, MapPin,
} from 'lucide-react'

export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ')
export type Go = (route: string) => void

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function useCount(to: number, ms = 900) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (reduced()) return setV(to)
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return v
}

/* ---------- Buttons ---------- */
type BtnState = 'default' | 'hover' | 'pressed' | 'disabled' | 'loading'
export function Btn({
  variant = 'primary', state = 'default', icon, full, children, className, ...p
}: { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber'; state?: BtnState; icon?: ReactNode; full?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const v = {
    primary: 'grad-cta text-white',
    secondary: 'bg-surface text-brand border border-line shadow-sm hover:border-indigo2',
    ghost: 'text-brand hover:bg-soft',
    danger: 'bg-[#DC2626] text-white shadow-[0_8px_18px_-8px_rgba(220,38,38,.7)]',
    amber: 'bg-amber text-[#0F172A] shadow-[0_8px_18px_-8px_rgba(245,158,11,.8)]',
  }[variant]
  const forced = { hover: '-translate-y-0.5 brightness-110', pressed: 'scale-[.97] brightness-95', default: '', disabled: '', loading: '' }[state]
  const off = state === 'disabled' || p.disabled
  return (
    <button
      {...p}
      disabled={off || state === 'loading'}
      aria-busy={state === 'loading'}
      className={cx(
        'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 font-semibold transition duration-300 ease-out',
        'hover:-translate-y-0.5 active:scale-[.97] cursor-pointer', v, forced, full && 'w-full',
        off && 'cursor-not-allowed opacity-45 hover:translate-y-0', className,
      )}
    >
      {state === 'loading' ? <Loader2 size={20} className="animate-spin" aria-hidden /> : icon}
      {state === 'loading' ? 'Working…' : children}
    </button>
  )
}

/* ---------- Inputs ---------- */
export function Field({
  label, hint, error, success, force, icon, area, className, ...p
}: { label: string; hint?: string; error?: string; success?: string; force?: 'focus'; icon?: ReactNode; area?: boolean; className?: string } & Record<string, any>) {
  const id = useId()
  const border = error ? 'border-danger' : success ? 'border-teal' : force === 'focus' ? 'border-indigo2 outline-2 outline-indigo2 outline-offset-2' : 'border-line focus-within:border-indigo2'
  const Tag: any = area ? 'textarea' : 'input'
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div className={cx('flex items-start gap-3 rounded-xl border bg-surface px-4 transition', border)}>
        {icon && <span className="mt-3.5 text-muted" aria-hidden>{icon}</span>}
        <Tag id={id} aria-invalid={!!error} aria-describedby={id + 'h'} rows={area ? 3 : undefined}
          className={cx('min-h-[48px] w-full resize-none bg-transparent py-3 text-base text-ink outline-none placeholder:text-muted/70')} {...p} />
        {error && <AlertCircle size={20} className="mt-3.5 shrink-0 text-danger" aria-hidden />}
        {success && <CheckCircle2 size={20} className="mt-3.5 shrink-0 text-teal" aria-hidden />}
      </div>
      <p id={id + 'h'} className={cx('mt-1.5 text-sm', error ? 'text-dangerink' : success ? 'text-tealink' : 'text-muted')}>
        {error || success || hint}
      </p>
    </div>
  )
}

export function Chip({ active, icon, children, onClick, onRemove }: { active?: boolean; icon?: ReactNode; children: ReactNode; onClick?: () => void; onRemove?: () => void }) {
  return (
    <span className="inline-flex">
      <button type="button" aria-pressed={active} onClick={onClick}
        className={cx('inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition duration-200',
          active ? 'border-indigo bg-soft text-brand' : 'border-line bg-surface text-ink hover:border-indigo2', onRemove && 'rounded-r-none pr-2')}>
        {active ? <Check size={16} aria-hidden /> : icon}{children}
      </button>
      {onRemove && (
        <button type="button" aria-label={`Remove ${children}`} onClick={onRemove}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-r-full border border-l-0 border-indigo bg-soft text-brand"><X size={16} /></button>
      )}
    </span>
  )
}

/* ---------- Badges (colour + icon + text, never colour alone) ---------- */
const tones = {
  success: ['#0D9488', 'var(--tealink)', CheckCircle2], warn: ['#D97706', 'var(--warnink)', AlertTriangle],
  danger: ['#DC2626', 'var(--dangerink)', AlertCircle], info: ['#6366F1', 'var(--brand)', Info], neutral: ['#64748B', 'var(--muted)', Circle],
} as const
export type Tone = keyof typeof tones
export function Badge({ tone = 'info', children, icon }: { tone?: Tone; children: ReactNode; icon?: ReactNode }) {
  const [c, t, I] = tones[tone]
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `color-mix(in srgb, ${c} 15%, transparent)`, color: t }}>
      {icon ?? <I size={14} aria-hidden />}{children}
    </span>
  )
}

/* ---------- Confidence ring ---------- */
export function Ring({ value, size = 64 }: { value: number; size?: number }) {
  const v = useCount(value, 1000)
  const id = useId()
  const r = (size - 10) / 2, c = 2 * Math.PI * r
  return (
    <div role="img" aria-label={`${value} percent match`} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id={id}><stop offset="0" stopColor="#3730A3" /><stop offset=".55" stopColor="#6366F1" /><stop offset="1" stopColor="#F59E0B" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-head leading-none text-ink">
        <span className="font-bold" style={{ fontSize: size * 0.3 }}>{v}</span>
        {size >= 80 && <span className="mt-0.5 text-[11px] font-medium text-muted">% match</span>}
      </div>
    </div>
  )
}

export function ScoreBar({ label, value, note, delay = 0, icon }: { label: string; value: number; note: string; delay?: number; icon?: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-semibold text-ink">{icon}{label}</span>
        <span className="font-mono font-bold text-brand">{value}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="grow h-full rounded-full bg-gradient-to-r from-indigo to-indigo2" style={{ width: `${value}%`, ['--d' as any]: `${delay}s` }} />
      </div>
      <p className="mt-1.5 text-sm text-muted">{note}</p>
    </div>
  )
}

/* ---------- Skeleton / tooltip / alerts ---------- */
export const Skel = ({ className }: { className?: string }) => <div aria-hidden className={cx('skel rounded-lg', className)} />

export function Tooltip({ text, children, show }: { text: string; children: ReactNode; show?: boolean }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span role="tooltip" className={cx('pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-lg bg-[#0F172A] px-3 py-2 text-xs text-white shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100', show ? 'opacity-100' : 'opacity-0')}>
        {text}
      </span>
    </span>
  )
}

export function Alert({ tone = 'info', title, children, toast }: { tone?: Tone; title: string; children?: ReactNode; toast?: boolean }) {
  const [c, t, I] = tones[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex items-start gap-3 rounded-2xl border bg-surface p-4', toast && 'shadow-card')} style={{ borderColor: `color-mix(in srgb, ${c} 45%, var(--line))`, background: toast ? undefined : `color-mix(in srgb, ${c} 8%, var(--surface))` }}>
      <I size={22} style={{ color: t }} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1"><p className="font-semibold text-ink">{title}</p>{children && <p className="mt-0.5 text-sm text-muted">{children}</p>}</div>
    </div>
  )
}

export function Modal({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <div className="relative flex min-h-[260px] items-center justify-center rounded-2xl bg-[#0F172A]/50 p-6">
      <div role="dialog" aria-label={title} className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-card">
        <h3 className="font-head text-xl font-semibold text-ink">{title}</h3>
        <p className="mt-2 text-muted">{children}</p>
        <div className="mt-5 flex gap-3">{actions}</div>
      </div>
    </div>
  )
}

/* ---------- Cards, art & backgrounds ---------- */
export const Card = ({ className, children, style }: { className?: string; children: ReactNode; style?: CSSProperties }) =>
  <div style={style} className={cx('rounded-2xl border border-line bg-surface shadow-card', className)}>{children}</div>

export function Blobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="blob absolute -left-16 -top-20 h-64 w-64 rounded-full bg-indigo2/30 blur-3xl" />
      <div className="blob absolute -right-10 top-24 h-60 w-60 rounded-full bg-amber/25 blur-3xl" style={{ animationDelay: '-5s' }} />
      <div className="blob absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-indigo/20 blur-3xl" style={{ animationDelay: '-9s' }} />
    </div>
  )
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grad flex items-center justify-center rounded-xl text-white shadow-md" style={{ width: size, height: size }}>
        <Search size={size * 0.56} strokeWidth={2.5} aria-hidden />
      </span>
      <span className="font-head text-lg font-bold tracking-tight text-ink">TraceBack</span>
    </span>
  )
}

export type Kind = 'backpack' | 'keys' | 'phone' | 'wallet' | 'headphones'
export function ItemArt({ kind = 'backpack', blur, partial, label, className, tint = '#312E81' }: { kind?: Kind; blur?: boolean; partial?: boolean; label?: string; className?: string; tint?: string }) {
  return (
    <div className={cx('relative overflow-hidden bg-gradient-to-br from-soft to-[#FEF3C7]/40', className)} role="img" aria-label={label ?? `Illustration of ${kind}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full" style={{ filter: blur ? 'blur(7px)' : undefined }}>
        <ellipse cx="60" cy="104" rx="34" ry="5" fill="#0F172A" opacity=".1" />
        {kind === 'backpack' && <g>
          <path d="M44 30a16 16 0 0 1 32 0" fill="none" stroke={tint} strokeWidth="5" />
          <rect x="30" y="30" width="60" height="70" rx="22" fill={tint} />
          <rect x="40" y="62" width="40" height="28" rx="10" fill="#4338CA" />
          <rect x="46" y="70" width="28" height="4" rx="2" fill="#A5B4FC" />
          <path d="M60 30v22" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="82" cy="84" r="5" fill="#F59E0B" />
        </g>}
        {kind === 'keys' && <g>
          <circle cx="44" cy="52" r="18" fill="none" stroke="#64748B" strokeWidth="6" />
          <path d="M58 62l30 30M76 80l8-8M84 88l8-8" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
          <rect x="30" y="68" width="22" height="26" rx="6" fill="#F59E0B" />
        </g>}
        {kind === 'phone' && <g>
          <rect x="36" y="14" width="48" height="90" rx="10" fill="#1E293B" />
          <rect x="41" y="22" width="38" height="70" rx="5" fill="#6366F1" />
          <circle cx="60" cy="98" r="2.5" fill="#94A3B8" />
          <circle cx="60" cy="52" r="12" fill="#F59E0B" opacity=".9" />
        </g>}
        {kind === 'wallet' && <g>
          <rect x="22" y="36" width="76" height="56" rx="12" fill="#92400E" />
          <rect x="22" y="46" width="76" height="14" fill="#B45309" />
          <rect x="74" y="60" width="30" height="20" rx="8" fill="#78350F" />
          <circle cx="86" cy="70" r="3" fill="#F59E0B" />
        </g>}
        {kind === 'headphones' && <g>
          <path d="M28 70V58a32 32 0 0 1 64 0v12" fill="none" stroke="#334155" strokeWidth="7" />
          <rect x="22" y="64" width="18" height="32" rx="8" fill="#6366F1" />
          <rect x="80" y="64" width="18" height="32" rx="8" fill="#6366F1" />
        </g>}
      </svg>
      {partial && (
        <div className="absolute inset-x-0 bottom-0 flex h-[48%] items-center justify-center gap-1.5 bg-white/20 text-xs font-semibold text-ink backdrop-blur-md">
          <span className="flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5"><Lock size={14} aria-hidden />Hidden until verified</span>
        </div>
      )}
      {blur && <div className="absolute inset-0 flex items-center justify-center"><span className="flex items-center gap-1 rounded-full bg-surface/90 p-1.5 text-ink"><Eye size={14} aria-hidden /></span></div>}
    </div>
  )
}

export function Illo({ kind, size = 160 }: { kind: 'magnifier' | 'backpack' | 'handshake' | 'wifi' | 'alert'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={{ magnifier: 'A friendly detective magnifier', backpack: 'A lonely backpack', handshake: 'Two hands shaking', wifi: 'A cloud with a broken signal', alert: 'A tilted warning sign' }[kind]} className="bob">
      <circle cx="80" cy="82" r="62" fill="#EEF2FF" opacity=".9" />
      <circle cx="30" cy="40" r="6" fill="#F59E0B" opacity=".7" /><circle cx="138" cy="54" r="4" fill="#6366F1" opacity=".6" />
      {kind === 'magnifier' && <g>
        <circle cx="72" cy="72" r="34" fill="#fff" stroke="#3730A3" strokeWidth="9" />
        <path d="M97 97l30 30" stroke="#F59E0B" strokeWidth="13" strokeLinecap="round" />
        <circle cx="62" cy="68" r="4.5" fill="#0F172A" /><circle cx="84" cy="68" r="4.5" fill="#0F172A" />
        <path d="M62 82q10 9 22 0" stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M52 52q8-10 22-9" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" />
      </g>}
      {kind === 'backpack' && <g>
        <path d="M62 44a18 18 0 0 1 36 0" fill="none" stroke="#3730A3" strokeWidth="6" />
        <rect x="46" y="44" width="68" height="78" rx="24" fill="#3730A3" />
        <rect x="58" y="86" width="44" height="28" rx="10" fill="#4F46E5" />
        <circle cx="68" cy="70" r="3.5" fill="#fff" /><circle cx="92" cy="70" r="3.5" fill="#fff" />
        <path d="M70 79q10 5 20 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M122 40l6-8M130 52l9-3" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      </g>}
      {kind === 'handshake' && <g>
        <path d="M22 78l30-18 22 8 22-8 22 18-24 32-20-12-20 12z" fill="#F59E0B" />
        <path d="M22 70l20-10 14 36-26 6z" fill="#3730A3" /><path d="M138 70l-20-10-14 36 26 6z" fill="#6366F1" />
        <path d="M70 78l12 8M80 70l12 8" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M80 28v14M62 34l6 10M98 34l-6 10" stroke="#0D9488" strokeWidth="5" strokeLinecap="round" />
      </g>}
      {kind === 'wifi' && <g>
        <path d="M34 78a60 60 0 0 1 92 0M50 94a38 38 0 0 1 60 0" stroke="#3730A3" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="80" cy="112" r="8" fill="#3730A3" /><path d="M36 38l88 88" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" />
      </g>}
      {kind === 'alert' && <g>
        <path d="M80 30l50 88H30z" fill="#F59E0B" stroke="#F59E0B" strokeWidth="8" strokeLinejoin="round" />
        <path d="M80 62v28" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" /><circle cx="80" cy="104" r="5" fill="#0F172A" />
      </g>}
    </svg>
  )
}

export function EmptyCard({ illo, title, text, action, secondary }: { illo: Parameters<typeof Illo>[0]['kind']; title: string; text: string; action?: ReactNode; secondary?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center">
      <Illo kind={illo} />
      <h3 className="mt-4 font-head text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-muted">{text}</p>
      <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">{action}{secondary}</div>
    </Card>
  )
}

/* ---------- QR (decorative, deterministic) ---------- */
export function QR({ seed = 7, size = 200 }: { seed?: number; size?: number }) {
  const cells = useMemo(() => {
    let s = seed
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const n = 25, out: [number, number][] = []
    const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inFinder(x, y) && rnd() > 0.52) out.push([x, y])
    return out
  }, [seed])
  const Finder = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect width="7" height="7" fill="#0F172A" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" fill="#0F172A" /></g>
  return (
    <svg width={size} height={size} viewBox="-1 -1 27 27" role="img" aria-label="Pickup QR code. Show this at the security desk." className="rounded-lg bg-white">
      <rect x="-1" y="-1" width="27" height="27" fill="#fff" />
      {cells.map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill="#0F172A" />)}
      <Finder x={0} y={0} /><Finder x={18} y={0} /><Finder x={0} y={18} />
    </svg>
  )
}

/* ---------- Campus map (zone picker, mini map, heatmap) ---------- */
export const zones = [
  { id: 'Library', x: 28, y: 22, w: 84, h: 56 }, { id: 'Student Union', x: 132, y: 22, w: 92, h: 56 }, { id: 'Sports Hall', x: 244, y: 22, w: 76, h: 70 },
  { id: 'Science Block', x: 28, y: 98, w: 84, h: 60 }, { id: 'Cafeteria', x: 132, y: 98, w: 92, h: 60 }, { id: 'Bus Stop', x: 244, y: 112, w: 76, h: 46 },
]
export function CampusMap({ selected, onPick, heat, pin, height = 180 }: { selected?: string; onPick?: (z: string) => void; heat?: boolean; pin?: string; height?: number }) {
  return (
    <svg viewBox="0 0 348 180" role="group" aria-label="Campus map" className="w-full rounded-xl border border-line bg-soft" style={{ height }} preserveAspectRatio="xMidYMid slice">
      <path d="M0 88H348M120 0V180M232 0V180" stroke="var(--line)" strokeWidth="8" opacity=".9" />
      <path d="M0 88H348M120 0V180M232 0V180" stroke="var(--surface)" strokeWidth="3" strokeDasharray="6 8" />
      {zones.map((z) => {
        const on = selected === z.id || pin === z.id
        const I = onPick ? 'g' : 'g'
        return (
          <I key={z.id} onClick={() => onPick?.(z.id)} style={{ cursor: onPick ? 'pointer' : undefined }} role={onPick ? 'button' : undefined} aria-label={onPick ? `Choose ${z.id}` : undefined} aria-pressed={onPick ? on : undefined}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="10" fill={on ? '#6366F1' : 'var(--surface)'} stroke={on ? '#3730A3' : 'var(--line)'} strokeWidth="2" />
            <text x={z.x + z.w / 2} y={z.y + z.h / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill={on ? '#fff' : 'var(--muted)'} fontFamily="Inter">{z.id}</text>
          </I>
        )
      })}
      {heat && [[70, 50, 34, 0.55], [178, 56, 26, 0.45], [178, 128, 38, 0.6], [280, 130, 18, 0.3], [60, 130, 16, 0.25]].map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#F59E0B" opacity={o} style={{ filter: 'blur(9px)' }} />
      ))}
      {pin && (() => { const z = zones.find((q) => q.id === pin)!; return <g transform={`translate(${z.x + z.w / 2} ${z.y + 12})`}><circle r="14" fill="#F59E0B" opacity=".3" /><path d="M0 -10a7 7 0 0 1 7 7c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 7-7z" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" /><circle cy="-3" r="2.5" fill="#0F172A" /></g> })()}
    </svg>
  )
}

/* ---------- Case timeline ---------- */
export const caseSteps = ['Reported', 'Matched', 'Verified', 'Ready for pickup', 'Recovered']
export function CaseTimeline({ at }: { at: number }) {
  return (
    <ol className="grid grid-cols-5" aria-label="Case progress">
      {caseSteps.map((s, i) => {
        const done = i < at, cur = i === at
        return (
          <li key={s} className="relative flex flex-col items-center text-center" aria-current={cur ? 'step' : undefined}>
            {i > 0 && <span aria-hidden className={cx('absolute right-1/2 top-[13px] h-0 w-full border-t-2', i <= at ? 'border-indigo2' : 'border-dashed border-line')} />}
            <span className={cx('relative z-[1] flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs', done ? 'border-teal bg-teal text-white' : cur ? 'glow border-indigo2 bg-surface text-brand' : 'border-line bg-surface text-muted')}>
              {done ? <Check size={14} aria-hidden /> : cur ? <span className="h-2.5 w-2.5 rounded-full bg-indigo2" /> : i + 1}
            </span>
            <span className={cx('mt-2 px-0.5 text-[11px] leading-tight sm:text-xs', cur ? 'font-semibold text-ink' : 'text-muted')}>{s}<span className="sr-only">{done ? ' (done)' : cur ? ' (current)' : ' (upcoming)'}</span></span>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- Stepper ---------- */
export function Stepper({ steps, current, d }: { steps: string[]; current: number; d?: boolean }) {
  const pct = ((current + 1) / steps.length) * 100
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm"><span className="font-semibold text-brand">Step {current + 1} of {steps.length}</span><span className="text-muted">{steps[current]}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Report progress">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo via-indigo2 to-amber transition-[width] duration-700 ease-out" style={{ width: pct + '%' }} />
      </div>
      {d && (
        <ol className="mt-5 flex items-center">
          {steps.map((s, i) => (
            <li key={s} className={cx('flex items-center', i < steps.length - 1 && 'flex-1')} aria-current={i === current ? 'step' : undefined}>
              <span className={cx('flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold', i < current ? 'border-teal bg-teal text-white' : i === current ? 'border-indigo2 bg-soft text-brand' : 'border-line bg-surface text-muted')}>{i < current ? <Check size={16} aria-hidden /> : i + 1}</span>
              <span className={cx('ml-3 whitespace-nowrap text-sm', i === current ? 'font-semibold text-ink' : 'text-muted')}>{s}</span>
              {i < steps.length - 1 && <span aria-hidden className="mx-4 h-0 flex-1 border-t-2 border-dotted border-indigo2/50" />}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/* ---------- Annotation (motion + accessibility notes) ---------- */
export function Anno({ motion, reduced: r, alt }: { motion?: string; reduced?: string; alt?: string }) {
  return (
    <div className="mt-3 space-y-1.5 rounded-xl border border-dashed border-[#94A3B8] bg-white/70 p-3 text-xs leading-relaxed text-[#475569]">
      {motion && <p className="flex gap-2"><Film size={14} className="mt-0.5 shrink-0 text-[#3730A3]" aria-hidden /><span><b className="text-[#0F172A]">Motion:</b> {motion}</span></p>}
      {r && <p className="flex gap-2"><Accessibility size={14} className="mt-0.5 shrink-0 text-[#0F766E]" aria-hidden /><span><b className="text-[#0F172A]">Reduced motion:</b> {r}</span></p>}
      {alt && <p className="flex gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-[#92400E]" aria-hidden /><span><b className="text-[#0F172A]">A11y / alt text:</b> {alt}</span></p>}
    </div>
  )
}

/* ---------- Device frame, scaled to fit ---------- */
export function Frame({ title, d, dark, children, notes }: { title: string; d?: boolean; dark?: boolean; children: ReactNode; notes?: Parameters<typeof Anno>[0] }) {
  const W = d ? 1440 : 390
  const outer = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1), [h, setH] = useState(800)
  useEffect(() => {
    const f = () => { if (outer.current) setS(Math.min(1, (outer.current.clientWidth - (d ? 2 : 12)) / W)); if (inner.current) setH(inner.current.offsetHeight) }
    f()
    const ro = new ResizeObserver(f)
    outer.current && ro.observe(outer.current); inner.current && ro.observe(inner.current)
    return () => ro.disconnect()
  }, [W, d])
  return (
    <figure className={cx('min-w-0', d ? 'w-full flex-1 basis-[640px]' : 'w-[402px] max-w-full shrink-0')}>
      <figcaption className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#0F172A]"><span className="rounded-md bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] text-white">{d ? '1440' : '390'}</span>{title}{dark && <span className="rounded-md bg-[#0B1020] px-2 py-0.5 text-[11px] text-[#E6EAF5]">dark</span>}</figcaption>
      <div ref={outer} className="w-full">
        <div style={{ height: h * s + (d ? 2 : 12) }} className={cx('overflow-hidden border border-[#CBD5E1] shadow-[0_30px_60px_-30px_rgba(15,23,42,.35)]', d ? 'rounded-xl' : 'rounded-[36px] border-[6px] border-[#0F172A]')}>
          <div ref={inner} style={{ width: W, transform: `scale(${s})`, transformOrigin: 'top left' }} className={cx('font-sans', dark ? 'dark' : 'light', 'bg-bg text-ink')}>
            {d && <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2.5"><i className="h-3 w-3 rounded-full bg-[#F87171]" /><i className="h-3 w-3 rounded-full bg-[#FBBF24]" /><i className="h-3 w-3 rounded-full bg-[#34D399]" /><span className="mx-auto rounded-md bg-bg px-24 py-1 font-mono text-xs text-muted">traceback.app</span></div>}
            <div className={cx('relative overflow-hidden', !d && 'min-h-[832px]')}>{children}</div>
          </div>
        </div>
      </div>
      {notes && <Anno {...notes} />}
    </figure>
  )
}
export { AlertCircle, AlertTriangle, Check, CheckCircle2, Circle, Info, Loader2, Lock, Search, X }
